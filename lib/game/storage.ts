import type {
  StorageLike,
  WorldData,
  WorldStorageAdapter,
  WorldSummary,
} from "./types";
import { parseWorldData, sanitizeWorldName } from "./world";

const STORAGE_VERSION = 1;
export const WORLD_STORAGE_KEY = "gtt:worlds:v1";
export const MAX_WORLD_SLOTS = 3;

type WorldEnvelope = {
  version: typeof STORAGE_VERSION;
  worlds: WorldData[];
};

export class LocalStorageAdapter implements WorldStorageAdapter {
  constructor(
    private readonly storage: StorageLike,
    private readonly key = WORLD_STORAGE_KEY,
  ) {}

  private read(): WorldEnvelope {
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return { version: STORAGE_VERSION, worlds: [] };
      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed !== "object" ||
        parsed === null ||
        (parsed as { version?: unknown }).version !== STORAGE_VERSION ||
        !Array.isArray((parsed as { worlds?: unknown }).worlds)
      ) {
        return { version: STORAGE_VERSION, worlds: [] };
      }
      const worlds = (parsed as { worlds: unknown[] }).worlds
        .map(parseWorldData)
        .filter((world): world is WorldData => world !== null)
        .slice(0, MAX_WORLD_SLOTS);
      return { version: STORAGE_VERSION, worlds };
    } catch {
      return { version: STORAGE_VERSION, worlds: [] };
    }
  }

  private write(worlds: WorldData[]) {
    this.storage.setItem(
      this.key,
      JSON.stringify({ version: STORAGE_VERSION, worlds } satisfies WorldEnvelope),
    );
  }

  async listWorlds(): Promise<WorldSummary[]> {
    return this.read()
      .worlds.map(({ id, name, createdAt, updatedAt }) => ({
        id,
        name,
        createdAt,
        updatedAt,
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async loadWorld(id: string): Promise<WorldData | null> {
    return this.read().worlds.find((world) => world.id === id) ?? null;
  }

  async saveWorld(world: WorldData): Promise<void> {
    const parsed = parseWorldData(world);
    if (!parsed) throw new Error("INVALID_WORLD_DATA");
    const { worlds } = this.read();
    const existingIndex = worlds.findIndex((item) => item.id === parsed.id);
    if (existingIndex === -1 && worlds.length >= MAX_WORLD_SLOTS) {
      throw new Error("WORLD_SLOT_LIMIT");
    }

    const saved = { ...parsed, updatedAt: new Date().toISOString() };
    if (existingIndex === -1) worlds.push(saved);
    else worlds[existingIndex] = saved;
    this.write(worlds);
  }

  async renameWorld(id: string, name: string): Promise<void> {
    const { worlds } = this.read();
    const index = worlds.findIndex((world) => world.id === id);
    if (index === -1) throw new Error("WORLD_NOT_FOUND");
    worlds[index] = {
      ...worlds[index],
      name: sanitizeWorldName(name),
      updatedAt: new Date().toISOString(),
    };
    this.write(worlds);
  }

  async deleteWorld(id: string): Promise<void> {
    const { worlds } = this.read();
    this.write(worlds.filter((world) => world.id !== id));
  }
}

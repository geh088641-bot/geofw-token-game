import { describe, expect, it } from "vitest";
import { LocalStorageAdapter } from "../../lib/game/storage";
import { createWorld } from "../../lib/game/world";

class MemoryStorage {
  private values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }
}

describe("LocalStorageAdapter", () => {
  it("saves, lists, loads, renames, and deletes a world", async () => {
    const adapter = new LocalStorageAdapter(new MemoryStorage());
    const world = createWorld("First", "2026-07-11T00:00:00.000Z");

    await adapter.saveWorld(world);
    await adapter.renameWorld(world.id, "  Better <World>  ");

    expect(await adapter.listWorlds()).toEqual([
      expect.objectContaining({ id: world.id, name: "Better World" }),
    ]);
    expect((await adapter.loadWorld(world.id))?.name).toBe("Better World");

    await adapter.deleteWorld(world.id);
    expect(await adapter.listWorlds()).toEqual([]);
  });

  it("enforces three local world slots", async () => {
    const adapter = new LocalStorageAdapter(new MemoryStorage());

    await adapter.saveWorld(createWorld("One"));
    await adapter.saveWorld(createWorld("Two"));
    await adapter.saveWorld(createWorld("Three"));

    await expect(adapter.saveWorld(createWorld("Four"))).rejects.toThrow(
      "WORLD_SLOT_LIMIT",
    );
  });

  it("ignores corrupt envelopes and malformed saved worlds", async () => {
    const corruptStorage = new MemoryStorage();
    corruptStorage.setItem("gtt:worlds:v1", "{broken");
    const corrupt = new LocalStorageAdapter(corruptStorage);
    expect(await corrupt.listWorlds()).toEqual([]);

    const malformedStorage = new MemoryStorage();
    malformedStorage.setItem(
      "gtt:worlds:v1",
      JSON.stringify({ version: 1, worlds: [{ id: "bad", cells: [] }] }),
    );
    const malformed = new LocalStorageAdapter(malformedStorage);
    expect(await malformed.listWorlds()).toEqual([]);
  });
});

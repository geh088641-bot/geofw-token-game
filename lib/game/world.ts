import {
  WORLD_DATA_VERSION,
  WORLD_GRID_SIZE,
  type PlayerProgress,
  type TerrainType,
  type WorldCell,
  type WorldData,
  type WorldObject,
  type WorldObjectType,
} from "./types";

const TERRAIN_TYPES = new Set<TerrainType>(["grass", "dirt", "water", "stone", "sand"]);
const OBJECT_TYPES = new Set<WorldObjectType>([
  "building",
  "tree",
  "road",
  "decoration",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function createProgressSnapshot(): PlayerProgress {
  return {
    points: 0,
    level: 1,
    completedTasks: [],
    lastDailyRewardDate: null,
    worldsCreated: 0,
    buildingsPlaced: 0,
    treesPlaced: 0,
    roadsPlaced: 0,
  };
}

function createId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `world-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0;
}

function parseProgress(value: unknown): PlayerProgress | null {
  if (!isRecord(value)) return null;
  const completedTasks = value.completedTasks;
  if (
    !isNonNegativeInteger(value.points) ||
    !isNonNegativeInteger(value.level) ||
    !Array.isArray(completedTasks) ||
    !completedTasks.every((task) => typeof task === "string" && task.length <= 64) ||
    !(value.lastDailyRewardDate === null || typeof value.lastDailyRewardDate === "string") ||
    !isNonNegativeInteger(value.worldsCreated) ||
    !isNonNegativeInteger(value.buildingsPlaced) ||
    !isNonNegativeInteger(value.treesPlaced) ||
    !isNonNegativeInteger(value.roadsPlaced)
  ) {
    return null;
  }

  return {
    points: value.points,
    level: Math.max(1, value.level),
    completedTasks: [...new Set(completedTasks)],
    lastDailyRewardDate: value.lastDailyRewardDate,
    worldsCreated: value.worldsCreated,
    buildingsPlaced: value.buildingsPlaced,
    treesPlaced: value.treesPlaced,
    roadsPlaced: value.roadsPlaced,
  };
}

function parseObject(value: unknown): WorldObject | null | undefined {
  if (value === null) return null;
  if (!isRecord(value) || !OBJECT_TYPES.has(value.type as WorldObjectType)) return undefined;
  if (![0, 1, 2, 3].includes(Number(value.rotation))) return undefined;
  return {
    type: value.type as WorldObjectType,
    rotation: Number(value.rotation) as WorldObject["rotation"],
  };
}

function parseCell(value: unknown): WorldCell | null {
  if (!isRecord(value) || !TERRAIN_TYPES.has(value.terrain as TerrainType)) return null;
  const object = parseObject(value.object);
  if (object === undefined) return null;
  return { terrain: value.terrain as TerrainType, object };
}

export function sanitizeWorldName(value: string) {
  const cleaned = value
    .normalize("NFKC")
    .replace(/[<>{}\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 32);
  return cleaned || "My Tiny World";
}

export function createWorld(name: string, timestamp = new Date().toISOString()): WorldData {
  const cells = Array.from({ length: WORLD_GRID_SIZE }, () =>
    Array.from({ length: WORLD_GRID_SIZE }, (): WorldCell => ({
      terrain: "grass",
      object: null,
    })),
  );

  return {
    version: WORLD_DATA_VERSION,
    id: createId(),
    name: sanitizeWorldName(name),
    createdAt: timestamp,
    updatedAt: timestamp,
    size: WORLD_GRID_SIZE,
    cells,
    progressSnapshot: createProgressSnapshot(),
  };
}

export function parseWorldData(value: unknown): WorldData | null {
  if (!isRecord(value)) return null;
  if (
    value.version !== WORLD_DATA_VERSION ||
    typeof value.id !== "string" ||
    value.id.length < 1 ||
    value.id.length > 128 ||
    typeof value.name !== "string" ||
    !isIsoDate(value.createdAt) ||
    !isIsoDate(value.updatedAt) ||
    value.size !== WORLD_GRID_SIZE ||
    !Array.isArray(value.cells) ||
    value.cells.length !== WORLD_GRID_SIZE
  ) {
    return null;
  }

  const cells: WorldCell[][] = [];
  for (const column of value.cells) {
    if (!Array.isArray(column) || column.length !== WORLD_GRID_SIZE) return null;
    const parsedColumn: WorldCell[] = [];
    for (const rawCell of column) {
      const cell = parseCell(rawCell);
      if (!cell) return null;
      parsedColumn.push(cell);
    }
    cells.push(parsedColumn);
  }

  const progress = parseProgress(value.progressSnapshot);
  if (!progress) return null;

  return {
    version: WORLD_DATA_VERSION,
    id: value.id,
    name: sanitizeWorldName(value.name),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    size: WORLD_GRID_SIZE,
    cells,
    progressSnapshot: progress,
  };
}

export function updateCell(
  world: WorldData,
  x: number,
  z: number,
  patch: Partial<WorldCell>,
): WorldData {
  if (
    !Number.isInteger(x) ||
    !Number.isInteger(z) ||
    x < 0 ||
    z < 0 ||
    x >= world.size ||
    z >= world.size
  ) {
    return world;
  }

  const columns = [...world.cells];
  const column = [...columns[x]];
  column[z] = { ...column[z], ...patch };
  columns[x] = column;

  return {
    ...world,
    cells: columns,
    updatedAt: new Date().toISOString(),
  };
}

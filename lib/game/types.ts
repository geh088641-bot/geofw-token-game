export const WORLD_DATA_VERSION = 1 as const;
export const WORLD_GRID_SIZE = 12 as const;

export type TerrainType = "grass" | "dirt" | "water" | "stone" | "sand";
export type WorldObjectType = "building" | "tree" | "road" | "decoration";
export type GameTool = "select" | "terrain" | WorldObjectType | "delete" | "rotate";

export type WorldObject = {
  type: WorldObjectType;
  rotation: 0 | 1 | 2 | 3;
};

export type WorldCell = {
  terrain: TerrainType;
  object: WorldObject | null;
};

export type PlayerProgress = {
  points: number;
  level: number;
  completedTasks: string[];
  lastDailyRewardDate: string | null;
  worldsCreated: number;
  buildingsPlaced: number;
  treesPlaced: number;
  roadsPlaced: number;
};

export type WorldData = {
  version: typeof WORLD_DATA_VERSION;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  size: typeof WORLD_GRID_SIZE;
  cells: WorldCell[][];
  progressSnapshot: PlayerProgress;
};

export type WorldSummary = Pick<
  WorldData,
  "id" | "name" | "createdAt" | "updatedAt"
>;

export interface WorldStorageAdapter {
  listWorlds(): Promise<WorldSummary[]>;
  loadWorld(id: string): Promise<WorldData | null>;
  saveWorld(world: WorldData): Promise<void>;
  deleteWorld(id: string): Promise<void>;
}

export type RewardClaimRequest = {
  walletAddress: string;
  points: number;
  rewardAmount: string;
  nonce: string;
};

export interface GameProgressAdapter {
  load(): Promise<PlayerProgress>;
  save(progress: PlayerProgress): Promise<void>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

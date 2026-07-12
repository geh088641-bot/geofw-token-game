import type { PlayerProgress, StorageLike, WorldObjectType } from "./types";

export const PROGRESS_STORAGE_KEY = "gtt:progress:v1";

export const TASK_REWARDS = {
  "first-entry": 100,
  "first-building": 20,
  "first-world-save": 30,
  "tutorial-builder": 50,
  daily: 10,
} as const;

export function calculateLevel(points: number) {
  return Math.floor(Math.max(0, points) / 100) + 1;
}

export function createInitialProgress(): PlayerProgress {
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

function withPoints(progress: PlayerProgress, points: number): PlayerProgress {
  const nextPoints = progress.points + points;
  return { ...progress, points: nextPoints, level: calculateLevel(nextPoints) };
}

export function applyReward(
  progress: PlayerProgress,
  taskId: string,
  points: number,
): PlayerProgress {
  if (progress.completedTasks.includes(taskId)) return progress;
  const next = withPoints(progress, points);
  return {
    ...next,
    completedTasks: [...next.completedTasks, taskId],
  };
}

export function applyEntryRewards(progress: PlayerProgress, localDate: string) {
  let next = applyReward(progress, "first-entry", TASK_REWARDS["first-entry"]);
  if (next.lastDailyRewardDate !== localDate) {
    next = {
      ...withPoints(next, TASK_REWARDS.daily),
      lastDailyRewardDate: localDate,
    };
  }
  return next;
}

export function recordPlacement(progress: PlayerProgress, type: WorldObjectType) {
  let next = { ...progress };
  if (type === "building") {
    next.buildingsPlaced += 1;
    next = applyReward(next, "first-building", TASK_REWARDS["first-building"]);
  } else if (type === "tree") {
    next.treesPlaced += 1;
  } else if (type === "road") {
    next.roadsPlaced += 1;
  }

  if (
    next.buildingsPlaced > 0 &&
    next.treesPlaced > 0 &&
    next.roadsPlaced > 0
  ) {
    next = applyReward(next, "tutorial-builder", TASK_REWARDS["tutorial-builder"]);
  }
  return next;
}

export function recordWorldSave(progress: PlayerProgress, isNewWorld: boolean) {
  let next = {
    ...progress,
    worldsCreated: progress.worldsCreated + (isNewWorld ? 1 : 0),
  };
  if (isNewWorld) {
    next = applyReward(next, "first-world-save", TASK_REWARDS["first-world-save"]);
  }
  return next;
}

function isProgress(value: unknown): value is PlayerProgress {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<PlayerProgress>;
  return (
    Number.isInteger(item.points) &&
    Number(item.points) >= 0 &&
    Number.isInteger(item.level) &&
    Number(item.level) >= 1 &&
    Array.isArray(item.completedTasks) &&
    item.completedTasks.every((task) => typeof task === "string") &&
    (item.lastDailyRewardDate === null || typeof item.lastDailyRewardDate === "string") &&
    Number.isInteger(item.worldsCreated) &&
    Number.isInteger(item.buildingsPlaced) &&
    Number.isInteger(item.treesPlaced) &&
    Number.isInteger(item.roadsPlaced)
  );
}

export function loadProgress(storage: StorageLike): PlayerProgress {
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed: unknown = JSON.parse(raw);
    return isProgress(parsed) ? parsed : createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(storage: StorageLike, progress: PlayerProgress) {
  storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
}

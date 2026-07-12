import { describe, expect, it } from "vitest";
import {
  applyEntryRewards,
  createInitialProgress,
  recordPlacement,
  recordWorldSave,
} from "../../lib/game/progress";

describe("game progress rewards", () => {
  it("grants first entry and one daily reward, then stays idempotent", () => {
    const entered = applyEntryRewards(createInitialProgress(), "2026-07-11");
    const repeated = applyEntryRewards(entered, "2026-07-11");

    expect(entered.points).toBe(110);
    expect(entered.level).toBe(2);
    expect(repeated).toEqual(entered);
  });

  it("grants the daily reward again on a later local date", () => {
    const dayOne = applyEntryRewards(createInitialProgress(), "2026-07-11");
    const dayTwo = applyEntryRewards(dayOne, "2026-07-12");

    expect(dayTwo.points).toBe(120);
    expect(dayTwo.lastDailyRewardDate).toBe("2026-07-12");
  });

  it("grants first building and tutorial rewards only once", () => {
    let progress = createInitialProgress();
    progress = recordPlacement(progress, "building");
    progress = recordPlacement(progress, "building");
    progress = recordPlacement(progress, "tree");
    progress = recordPlacement(progress, "road");
    progress = recordPlacement(progress, "road");

    expect(progress.points).toBe(70);
    expect(progress.buildingsPlaced).toBe(2);
    expect(progress.completedTasks).toEqual(
      expect.arrayContaining(["first-building", "tutorial-builder"]),
    );
  });

  it("grants first-world save once while counting new worlds", () => {
    let progress = createInitialProgress();
    progress = recordWorldSave(progress, true);
    progress = recordWorldSave(progress, false);
    progress = recordWorldSave(progress, true);

    expect(progress.points).toBe(30);
    expect(progress.worldsCreated).toBe(2);
  });
});

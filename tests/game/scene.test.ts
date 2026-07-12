import { describe, expect, it } from "vitest";
import {
  cellKey,
  getRenderQuality,
  rotationToRadians,
} from "../../components/game/scene";

describe("scene helpers", () => {
  it("caps desktop rendering quality", () => {
    expect(
      getRenderQuality({ coarsePointer: false, width: 1440, devicePixelRatio: 3 }),
    ).toEqual({
      antialias: true,
      shadows: true,
      pixelRatio: 1.75,
    });
  });

  it("uses a lower mobile GPU budget", () => {
    expect(
      getRenderQuality({ coarsePointer: true, width: 390, devicePixelRatio: 3 }),
    ).toEqual({
      antialias: false,
      shadows: false,
      pixelRatio: 1.25,
    });
  });

  it("maps cell and quarter-turn values deterministically", () => {
    expect(cellKey(2, 7)).toBe("2:7");
    expect(rotationToRadians(3)).toBeCloseTo((Math.PI * 3) / 2);
  });
});

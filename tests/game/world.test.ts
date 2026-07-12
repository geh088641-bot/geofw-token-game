import { describe, expect, it } from "vitest";
import {
  createWorld,
  parseWorldData,
  sanitizeWorldName,
  updateCell,
} from "../../lib/game/world";

describe("sanitizeWorldName", () => {
  it("removes control and markup characters and limits the name", () => {
    const unsafe = "  <script>\u0000银河城市银河城市银河城市银河城市银河城市银河城市银河城市  ";
    const safe = sanitizeWorldName(unsafe);

    expect(safe).not.toMatch(/[<>\u0000-\u001f]/);
    expect(safe.length).toBeLessThanOrEqual(32);
    expect(safe).toContain("银河城市");
  });

  it("falls back to a bilingual default for an empty value", () => {
    expect(sanitizeWorldName("  <>  ")).toBe("My Tiny World");
  });
});

describe("world data", () => {
  it("creates a 12 by 12 versioned world with independent cells", () => {
    const world = createWorld("Golden Bay", "2026-07-11T00:00:00.000Z");

    expect(world.version).toBe(1);
    expect(world.name).toBe("Golden Bay");
    expect(world.size).toBe(12);
    expect(world.cells).toHaveLength(12);
    expect(world.cells[0]).toHaveLength(12);
    expect(world.cells[0][0]).not.toBe(world.cells[0][1]);
  });

  it("updates one cell without mutating the original world", () => {
    const world = createWorld("Harbor");
    const changed = updateCell(world, 2, 3, {
      terrain: "dirt",
      object: { type: "building", rotation: 1 },
    });

    expect(world.cells[2][3].terrain).toBe("grass");
    expect(changed.cells[2][3]).toEqual({
      terrain: "dirt",
      object: { type: "building", rotation: 1 },
    });
    expect(changed.cells[1]).toBe(world.cells[1]);
  });

  it("accepts a valid serialized world and rejects malformed input", () => {
    const valid = createWorld("Safe World");

    expect(parseWorldData(JSON.parse(JSON.stringify(valid)))?.name).toBe("Safe World");
    expect(parseWorldData({ ...valid, size: 999 })).toBeNull();
    expect(parseWorldData({ ...valid, cells: "<img onerror=alert(1)>" })).toBeNull();
    expect(parseWorldData(null)).toBeNull();
  });
});

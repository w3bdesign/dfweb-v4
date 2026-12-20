import { describe, expect, it } from "vitest";
import {
  MATRIX_GLYPHS,
  RAMP,
  clamp,
  computeClickScramble,
  computeGlyphGlow,
  computeRainIntensity,
  createRainColumns,
  domeField,
  hash,
  matrixColour,
  noise,
  pick,
  resolveCellGlyph,
  smooth,
} from "@/components/Animations/utils/MatrixDome.utils";

describe("MatrixDome.utils", () => {
  it("clamps values within bounds", () => {
    // Arrange
    const low = -5;
    const mid = 3;
    const high = 15;

    // Act
    const lowResult = clamp(low, 0, 10);
    const midResult = clamp(mid, 0, 10);
    const highResult = clamp(high, 0, 10);

    // Assert
    expect(lowResult).toBe(0);
    expect(midResult).toBe(3);
    expect(highResult).toBe(10);
  });

  it("computes smoothstep interpolation", () => {
    // Arrange
    const edges = [0, 0.5, 1];

    // Act
    const results = edges.map(smooth);

    // Assert
    expect(results).toEqual([0, 0.5, 1]);
  });

  it("produces deterministic hash values in [0, 1)", () => {
    // Arrange
    const a = 4;
    const b = 9;

    // Act
    const first = hash(a, b);
    const second = hash(a, b);
    const withThird = hash(a, b, 2);

    // Assert
    expect(first).toBe(second);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(1);
    expect(withThird).not.toBe(first);
  });

  it("picks an element from an array safely", () => {
    // Arrange
    const items = ["a", "b", "c"];

    // Act
    const start = pick(items, 0);
    const end = pick(items, 1);

    // Assert
    expect(start).toBe("a");
    expect(end).toBe("c");
  });

  it("computes bounded noise and domeField values", () => {
    // Arrange
    const px = 0.1;
    const py = -0.2;

    // Act
    const n = noise(px, py);
    const field = domeField(px, py, 1.5, 1.6);

    // Assert
    expect(n).toBeGreaterThanOrEqual(0);
    expect(n).toBeLessThanOrEqual(1);
    expect(field.shape).toBeGreaterThanOrEqual(0);
    expect(field.shape).toBeLessThanOrEqual(1);
    expect(field.order).toBeGreaterThanOrEqual(0);
    expect(field.order).toBeLessThanOrEqual(1);
  });

  it("formats matrixColour rgba strings across intensities", () => {
    // Arrange
    const dim = 0.2;
    const bright = 0.95;

    // Act
    const dimColor = matrixColour(dim);
    const brightColor = matrixColour(bright, 0.5);

    // Assert
    expect(dimColor).toMatch(/^rgba\(\d+,\d+,\d+,[\d.]+\)$/);
    expect(brightColor).toMatch(/^rgba\(\d+,\d+,\d+,[\d.]+\)$/);
    expect(RAMP.length).toBeGreaterThan(0);
    expect(MATRIX_GLYPHS.length).toBeGreaterThan(0);
  });

  it("computes phosphor glow for head, trail, and dim glyphs", () => {
    // Arrange
    const headBright = 1;
    const trailBright = 0.6;
    const dimBright = 0.2;

    // Act
    const headGlow = computeGlyphGlow(headBright);
    const trailGlow = computeGlyphGlow(trailBright);
    const dimGlow = computeGlyphGlow(dimBright);

    // Assert
    expect(headGlow.blur).toBeGreaterThan(trailGlow.blur);
    expect(trailGlow.blur).toBeGreaterThan(0);
    expect(dimGlow.blur).toBe(0);
  });

  it("creates rain columns starting above the top edge", () => {
    // Arrange
    const cols = 10;

    // Act
    const columns = createRainColumns(cols);

    // Assert
    expect(columns).toHaveLength(cols);
    for (const col of columns) {
      expect(typeof col.on).toBe("boolean");
      expect(col.speed).toBeGreaterThan(0);
      expect(col.off).toBeLessThanOrEqual(0);
      expect(col.len).toBeGreaterThanOrEqual(6);
    }
  });

  it("computes rain intensity for inactive, pre-entry, head, tail, and out-of-range cells", () => {
    // Arrange
    const inactiveCol = { on: false, speed: 5, off: 0, len: 10 };
    const preEntryCol = { on: true, speed: 5, off: -10, len: 10 };
    const activeCol = { on: true, speed: 0, off: 5, len: 10 };

    // Act
    const inactive = computeRainIntensity(inactiveCol, 0, 20, 1, 1);
    const earlyIntro = computeRainIntensity(activeCol, 5, 20, 1, 0.01);
    const preEntry = computeRainIntensity(preEntryCol, 0, 20, 1, 1);
    const head = computeRainIntensity(activeCol, 5, 20, 0, 1);
    const tail = computeRainIntensity(activeCol, 2, 20, 0, 1);
    const outside = computeRainIntensity(activeCol, 15, 20, 0, 1);

    // Assert
    expect(inactive).toBe(0);
    expect(earlyIntro).toBe(0);
    expect(preEntry).toBe(0);
    expect(head).toBe(1);
    expect(tail).toBeGreaterThan(0);
    expect(tail).toBeLessThan(1);
    expect(outside).toBe(0);
  });

  it("computes click scramble intensity from active ripples", () => {
    // Arrange
    const clicks = [{ x: 0, y: 0, t: 1 }];

    // Act
    const onRing = computeClickScramble(clicks, 0.425, 0, 1.5);
    const noClicks = computeClickScramble([], 0, 0, 1.5);

    // Assert
    expect(onRing).toBeGreaterThan(0);
    expect(noClicks).toBe(0);
  });

  it("resolves glyphs for dim, scrambled, rain, and dome cells", () => {
    // Arrange
    const base = { c: 1, r: 2, t: 1, glyphTick: 14, scrambleTick: 22 };

    // Act
    const dim = resolveCellGlyph({ ...base, shapeI: 0.01, rainI: 0, sc: 0 });
    const scrambled = resolveCellGlyph({
      ...base,
      shapeI: 0.1,
      rainI: 0,
      sc: 10,
    });
    const rain = resolveCellGlyph({ ...base, shapeI: 0.1, rainI: 0.8, sc: 0 });
    const dome = resolveCellGlyph({ ...base, shapeI: 0.8, rainI: 0, sc: 0 });

    // Assert
    expect(dim).toBeNull();
    expect(scrambled).not.toBeNull();
    expect(rain).not.toBeNull();
    expect(dome).not.toBeNull();
  });
});

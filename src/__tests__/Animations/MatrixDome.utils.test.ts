import { describe, expect, it } from "vitest";
import {
  MATRIX_GLYPHS,
  RAMP,
  clamp,
  createRainColumns,
  domeField,
  hash,
  matrixColour,
  noise,
  pick,
  smooth,
} from "@/components/Animations/MatrixDome.utils";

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

  it("creates rain columns with expected properties", () => {
    // Arrange
    const cols = 10;
    const rows = 20;

    // Act
    const columns = createRainColumns(cols, rows);

    // Assert
    expect(columns).toHaveLength(cols);
    for (const col of columns) {
      expect(typeof col.on).toBe("boolean");
      expect(col.speed).toBeGreaterThan(0);
      expect(col.len).toBeGreaterThanOrEqual(6);
    }
  });
});

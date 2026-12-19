export const RAMP = " .:-=+*ｦｱﾊ7Z8#@".split("");
export const MATRIX_GLYPHS =
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEFZ:."=*+-<>¦|'.split(
    "",
  );

export interface RainColumn {
  on: boolean;
  speed: number;
  off: number;
  len: number;
}

export interface WorldPoint {
  x: number;
  y: number;
  t: number;
}

export const clamp = (v: number, a: number, b: number): number =>
  Math.min(b, Math.max(a, v));

export const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Deterministic hash in [0, 1). */
export const hash = (a: number, b: number, c = 0): number => {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return (x - Math.floor(x)) % 1;
};

export const pick = (arr: string[], h: number): string =>
  arr[Math.min(arr.length - 1, Math.floor(h * arr.length))];

export const noise = (x: number, y: number): number =>
  0.5 +
  0.25 *
    (Math.sin(x * 1.7 + Math.sin(y * 1.3 + 1.1)) + Math.cos(y * 1.1 - x * 0.6));

/** Maps intensity [0, 1] to dark green -> #00ff41 -> pale highlight. */
export function matrixColour(intensity: number, alphaScale = 1): string {
  const hi = clamp((intensity - 0.82) / 0.18, 0, 1);
  const r = Math.round(190 * hi * hi);
  const g = Math.round(40 + 215 * intensity);
  const b = Math.round(150 * hi * hi + 8 * intensity);
  const alpha = clamp((0.14 + intensity * 0.86) * alphaScale, 0, 1);
  return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

/** Computes the warped dome field shape and reveal order. */
export function domeField(
  px: number,
  py: number,
  t: number,
  aspect: number,
): { shape: number; order: number } {
  const qx0 = px / 2.1;
  const qy0 = py / 2.1;
  const wx = noise(qx0 * 1.6 + t * 0.09, qy0 * 1.6 - t * 0.07) - 0.5;
  const wy = noise(qx0 * 1.6 + 4.3 - t * 0.05, qy0 * 1.6 + t * 0.06) - 0.5;
  const qx = qx0 + wx * 0.09;
  const qy = qy0 + wy * 0.09;
  const wide = Math.max(aspect, 0.9);
  const cx = 0.05 * Math.sin(t * 0.45) * wide;
  const cy = -0.7;
  const rx = 0.82 * wide;
  const ry = 0.64 * (1 + 0.04 * Math.sin(t * 0.8));
  const dx = (qx - cx) / rx;
  const dy = (qy - cy) / ry;
  const d = Math.sqrt(dx * dx + dy * dy);
  const shape = clamp(Math.pow(clamp(1 - d, 0, 1), 0.615) * 1.35, 0, 1);
  const order = clamp((d - 0.2) * 1.3, 0, 1);
  return { shape, order };
}

export function createRainColumns(cols: number, rows: number): RainColumn[] {
  return Array.from({ length: cols }, (_, c) => ({
    on: hash(c, 3.3) < 0.6,
    speed: 3.5 + hash(c, 7.1) * 8,
    off: hash(c, 1.9) * (rows + 40),
    len: 6 + Math.floor(hash(c, 5.5) * 18),
  }));
}

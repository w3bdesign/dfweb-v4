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

/** Computes CRT phosphor glow parameters for a glyph based on its brightness. */
export function computeGlyphGlow(bright: number): {
  blur: number;
  color: string;
} {
  if (bright > 0.9) {
    return { blur: 14, color: "rgba(200, 255, 215, 0.95)" };
  }
  if (bright > 0.35) {
    const t = clamp((bright - 0.35) / 0.55, 0, 1);
    return {
      blur: Math.round((2 + t * 6) * 10) / 10,
      color: "rgba(0, 255, 65, 0.55)",
    };
  }
  return { blur: 0, color: "transparent" };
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
  const d = Math.hypot(dx, dy);
  const shape = clamp(Math.pow(clamp(1 - d, 0, 1), 0.615) * 1.35, 0, 1);
  const order = clamp((d - 0.2) * 1.3, 0, 1);
  return { shape, order };
}

export function createRainColumns(cols: number): RainColumn[] {
  return Array.from({ length: cols }, (_, c) => ({
    on: hash(c, 3.3) < 0.6,
    speed: 3.5 + hash(c, 7.1) * 8,
    off: -hash(c, 1.9) * 18,
    len: 6 + Math.floor(hash(c, 5.5) * 18),
  }));
}

export function computeRainIntensity(
  rainCol: RainColumn,
  row: number,
  rows: number,
  t: number,
  intro: number,
): number {
  if (!rainCol.on || intro <= 0.02) return 0;

  const rawHead = rainCol.off + rainCol.speed * t;
  if (rawHead < 0) return 0;

  const span = rows + rainCol.len + 10;
  const head = rawHead % span;
  const d = head - row;
  const dd = d < 0 ? d + span : d;
  if (dd >= rainCol.len) return 0;

  return dd < 1 ? 1 : Math.pow(1 - dd / rainCol.len, 1.6) * 0.62 * intro;
}

export function computeClickScramble(
  clicks: WorldPoint[],
  px: number,
  py: number,
  t: number,
): number {
  let sc = 0;
  for (const k of clicks) {
    const age = t - k.t;
    const dist = Math.hypot(px - k.x, py - k.y);
    sc = Math.max(
      sc,
      0.45 * Math.exp(-(((dist - age * 0.85) / 0.05) ** 2)) * (1 - age / 1.4),
    );
  }
  return sc;
}

export function resolveCellGlyph(params: {
  c: number;
  r: number;
  t: number;
  shapeI: number;
  rainI: number;
  sc: number;
  glyphTick: number;
  scrambleTick: number;
}): { ch: string; bright: number } | null {
  const { c, r, t, shapeI, rainI, sc, glyphTick, scrambleTick } = params;
  const intensity = Math.max(shapeI * 0.95, rainI);
  if (intensity < 0.035 && sc < 0.05) return null;

  if (sc > 0.05 && hash(c, r, scrambleTick) < sc * 0.9) {
    return {
      ch: pick(MATRIX_GLYPHS, hash(c * 1.7, r * 2.3, scrambleTick)),
      bright: Math.max(intensity, 0.25 + 0.45 * sc),
    };
  }

  if (rainI > shapeI * 0.95 && rainI > 0.05) {
    return {
      ch: pick(MATRIX_GLYPHS, hash(c, r, Math.floor(t * 12))),
      bright: intensity,
    };
  }

  const wob = shapeI > 0.04 ? (hash(c, r, glyphTick) - 0.5) * 0.22 : 0;
  const idx = clamp(
    Math.round(clamp(shapeI + wob, 0, 1) * (RAMP.length - 1)),
    0,
    RAMP.length - 1,
  );
  const ch = RAMP[idx];
  return ch === " " ? null : { ch, bright: intensity };
}

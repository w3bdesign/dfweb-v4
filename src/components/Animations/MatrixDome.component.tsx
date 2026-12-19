"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import {
  MATRIX_GLYPHS,
  RAMP,
  clamp,
  createRainColumns,
  domeField,
  hash,
  matrixColour,
  pick,
  smooth,
  type RainColumn,
  type WorldPoint,
} from "./MatrixDome.utils";

interface MatrixDomeProps {
  /** Container element to observe for pointer events; defaults to the canvas wrapper. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Seconds the intro reveal takes. Default 2.8. */
  introSeconds?: number;
}

/**
 * Interactive Matrix dome & rain canvas background with vignette and CRT scanline overlays.
 * Respects prefers-reduced-motion by rendering a single static frame.
 */
const MatrixDome = ({
  containerRef,
  introSeconds = 2.8,
}: MatrixDomeProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const eventTarget = containerRef?.current ?? wrapper;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const start = performance.now();

    let width = 1;
    let height = 1;
    let dpr = 1;
    let cell = 16;
    let cols = 1;
    let rows = 1;
    let aspect = 1;
    let rain: RainColumn[] = [];
    const trail: WorldPoint[] = [];
    const clicks: WorldPoint[] = [];
    let raf = 0;

    const now = () => (performance.now() - start) / 1000;

    const draw = (t: number) => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);

      const intro = reduce ? 1 : smooth(clamp(t / introSeconds, 0, 1));
      const glyphTick = Math.floor(t * 14);
      const scrambleTick = Math.floor(t * 22);

      const liveTrail = trail.filter((p) => t - p.t < 1.0);
      trail.length = 0;
      trail.push(...liveTrail.slice(-24));

      const liveClicks = clicks.filter((p) => t - p.t < 1.4);
      clicks.length = 0;
      clicks.push(...liveClicks);

      ctx.shadowColor = "#00ff41";

      for (let r = 0; r < rows; r++) {
        const py = 0.5 - (r + 0.5) / rows;
        const sy = (r + 0.5) * cell;

        for (let c = 0; c < cols; c++) {
          const px = ((c + 0.5) / cols - 0.5) * aspect;
          const sx = (c + 0.5) * cell;

          const f = domeField(px, py, t, aspect);
          const shape = f.shape * smooth(clamp((py + 0.42) / 0.36, 0, 1));
          const rv = clamp((intro * 1.45 - f.order) / 0.45, 0, 1);
          const rvs = rv * rv * (3 - 2 * rv);
          const shapeI = shape * (0.7 + 0.3 * rvs) * rvs;

          const rainCol = rain[c];
          let rainI = 0;
          if (rainCol.on && intro > 0.02) {
            const span = rows + rainCol.len + 10;
            const head = (rainCol.off + rainCol.speed * t) % span;
            const d = head - r;
            const dd = d < 0 ? d + span : d;
            if (dd < rainCol.len) {
              rainI = Math.pow(1 - dd / rainCol.len, 1.6) * 0.62 * intro;
              if (dd < 1) rainI = 1;
            }
          }

          let sc = 0;
          for (const p of trail) {
            const dx = px - p.x;
            const dy = py - p.y;
            const age = t - p.t;
            sc = Math.max(
              sc,
              0.55 *
                (1 - age / 1.0) *
                Math.exp(-(dx * dx + dy * dy) / (0.075 * 0.075)),
            );
          }
          for (const k of clicks) {
            const age = t - k.t;
            const dx = px - k.x;
            const dy = py - k.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            sc = Math.max(
              sc,
              0.45 *
                Math.exp(-(((dist - age * 0.85) / 0.05) ** 2)) *
                (1 - age / 1.4),
            );
          }

          const intensity = Math.max(shapeI * 0.95, rainI);
          if (intensity < 0.035 && sc < 0.05) continue;

          let ch: string;
          let bright = intensity;

          if (sc > 0.05 && hash(c, r, scrambleTick) < sc * 0.9) {
            ch = pick(MATRIX_GLYPHS, hash(c * 1.7, r * 2.3, scrambleTick));
            bright = Math.max(intensity, 0.25 + 0.45 * sc);
          } else if (rainI > shapeI * 0.95 && rainI > 0.05) {
            ch = pick(MATRIX_GLYPHS, hash(c, r, Math.floor(t * 12)));
          } else {
            const wob =
              shapeI > 0.04 ? (hash(c, r, glyphTick) - 0.5) * 0.22 : 0;
            const idx = clamp(
              Math.round(clamp(shapeI + wob, 0, 1) * (RAMP.length - 1)),
              0,
              RAMP.length - 1,
            );
            ch = RAMP[idx];
          }

          if (ch === " ") continue;

          if (bright > 0.9) ctx.shadowBlur = 10;
          else if (ctx.shadowBlur) ctx.shadowBlur = 0;

          ctx.fillStyle = matrixColour(bright);
          ctx.fillText(ch, sx, sy);
        }
      }

      ctx.shadowBlur = 0;
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.round(clamp(height / 32, 16, 22));
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      aspect = width / height;
      ctx.font = `${Math.round(cell * 0.95)}px ui-monospace, "MS Gothic", "Noto Sans Mono CJK JP", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      rain = createRainColumns(cols, rows);
      if (reduce) draw(introSeconds + 2);
    };

    const loop = () => {
      draw(now());
      raf = requestAnimationFrame(loop);
    };

    const toWorld = (e: PointerEvent): WorldPoint => {
      const rect = wrapper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      return {
        x: (x / rect.width - 0.5) * (rect.width / rect.height),
        y: 0.5 - y / rect.height,
        t: now(),
      };
    };

    const onMove = (e: PointerEvent) => {
      trail.push(toWorld(e));
    };

    const onDown = (e: PointerEvent) => {
      clicks.push(toWorld(e));
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrapper);
    eventTarget.addEventListener("pointermove", onMove, { passive: true });
    eventTarget.addEventListener("pointerdown", onDown);

    resize();
    if (reduce) draw(introSeconds + 2);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      eventTarget.removeEventListener("pointermove", onMove);
      eventTarget.removeEventListener("pointerdown", onDown);
    };
  }, [containerRef, introSeconds]);

  return (
    <div ref={wrapperRef} className="absolute inset-0 w-full h-full bg-black">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full h-full opacity-65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(0,0,0,0)_35%,rgba(0,0,0,0.85)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0)_0_2px,rgba(0,0,0,0.35)_2px_3px)]"
      />
    </div>
  );
};

export default MatrixDome;

"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import {
  clamp,
  computeClickScramble,
  computeGlyphGlow,
  computeRainIntensity,
  createRainColumns,
  domeField,
  matrixColour,
  resolveCellGlyph,
  smooth,
  type RainColumn,
  type WorldPoint,
} from "./utils/MatrixDome.utils";

/** Tailwind's `md` breakpoint; narrower canvases are treated as phones */
const PHONE_MAX_WIDTH = 768;
/**
 * Minimum time between frames on phones, to save battery. It is just under
 * 1000 / 30, so small timing variations don't drop a frame.
 */
const PHONE_FRAME_MS = 30;
/** Smaller characters on phones, so the narrow canvas fits enough columns */
const PHONE_CELL_SIZE = 12;

interface MatrixDomeProps {
  /** Container element to observe for pointer events; defaults to the canvas wrapper. */
  containerRef?: RefObject<HTMLElement | null>;
  /** Seconds the intro reveal takes. Default 2.8. */
  introSeconds?: number;
  /** Extra classes for the canvas wrapper. */
  className?: string;
}

/**
 * Interactive Matrix dome & rain canvas background with vignette and CRT scanline overlays.
 * Respects prefers-reduced-motion by rendering a single static frame.
 * The animation is paused while the canvas is off-screen or hidden, and runs
 * at about 30 frames per second on phones.
 */
const MatrixDome = ({
  containerRef,
  introSeconds = 2.8,
  className = "",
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
    let start = performance.now();
    let pausedAt = start;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let cell = 16;
    let cols = 1;
    let rows = 1;
    let aspect = 1;
    let rain: RainColumn[] = [];
    const clicks: WorldPoint[] = [];
    let raf = 0;
    let lastFrame = 0;

    const now = () => (performance.now() - start) / 1000;

    const drawCell = (
      c: number,
      r: number,
      t: number,
      intro: number,
      glyphTick: number,
      scrambleTick: number,
    ) => {
      const px = ((c + 0.5) / cols - 0.5) * aspect;
      const py = 0.5 - (r + 0.5) / rows;
      const f = domeField(px, py, t, aspect);
      const shape = f.shape * smooth(clamp((py + 0.42) / 0.36, 0, 1));
      const rvs = smooth(clamp((intro * 1.45 - f.order) / 0.45, 0, 1));
      const shapeI = shape * (0.7 + 0.3 * rvs) * rvs;
      const rainI = computeRainIntensity(rain[c], r, rows, t, intro);
      const sc = computeClickScramble(clicks, px, py, t);

      const glyph = resolveCellGlyph({
        c,
        r,
        t,
        shapeI,
        rainI,
        sc,
        glyphTick,
        scrambleTick,
      });
      if (!glyph) return;

      const glow = computeGlyphGlow(glyph.bright);
      ctx.shadowBlur = glow.blur;
      if (glow.blur > 0) ctx.shadowColor = glow.color;
      ctx.fillStyle = matrixColour(glyph.bright);
      ctx.fillText(glyph.ch, (c + 0.5) * cell, (r + 0.5) * cell);
    };

    const draw = (t: number) => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);

      const intro = reduce ? 1 : smooth(clamp(t / introSeconds, 0, 1));
      const glyphTick = Math.floor(t * 14);
      const scrambleTick = Math.floor(t * 22);

      const liveClicks = clicks.filter((p) => t - p.t < 1.4);
      clicks.length = 0;
      clicks.push(...liveClicks);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          drawCell(c, r, t, intro, glyphTick, scrambleTick);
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
      cell =
        width < PHONE_MAX_WIDTH
          ? PHONE_CELL_SIZE
          : Math.round(clamp(height / 32, 16, 22));
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      aspect = width / height;
      ctx.font = `${Math.round(cell * 0.95)}px ui-monospace, "MS Gothic", "Noto Sans Mono CJK JP", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      rain = createRainColumns(cols);
      if (reduce) draw(introSeconds + 2);
    };

    const loop = (timestamp: number) => {
      raf = requestAnimationFrame(loop);
      if (width < PHONE_MAX_WIDTH && timestamp - lastFrame < PHONE_FRAME_MS) {
        return;
      }
      lastFrame = timestamp;
      draw(now());
    };

    const play = () => {
      if (raf) return;
      // Skip the paused time, so the animation continues where it stopped
      start += performance.now() - pausedAt;
      raf = requestAnimationFrame(loop);
    };

    const pause = () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
      pausedAt = performance.now();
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

    const onDown = (e: PointerEvent) => {
      // Only the running loop clears old clicks
      if (!raf) return;
      clicks.push(toWorld(e));
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrapper);
    eventTarget.addEventListener("pointerdown", onDown);

    // Also reports a display: none canvas as not visible
    const visibility = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) play();
        else pause();
      },
      { rootMargin: "100px" },
    );

    // Draws the static frame when reduced motion is on
    resize();
    if (!reduce) visibility.observe(wrapper);

    return () => {
      pause();
      visibility.disconnect();
      ro.disconnect();
      eventTarget.removeEventListener("pointerdown", onDown);
    };
  }, [containerRef, introSeconds]);

  return (
    <div
      ref={wrapperRef}
      className={`absolute inset-0 w-full h-full bg-black ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        tabIndex={-1}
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

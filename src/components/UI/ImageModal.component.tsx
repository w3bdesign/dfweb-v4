"use client";

import React, {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";

export interface ImageModalProps {
  /** Whether the modal is currently open */
  isOpen: boolean;
  /** Callback invoked when the modal requests to close */
  onClose: () => void;
  /** Image source URL (already sized to natural/max dimensions) */
  src: string;
  /** Accessible alt text for the image */
  alt: string;
  /** Title displayed in the modal header */
  title: string;
  /** Natural width of the image in px (prevents upscaling) */
  naturalWidth: number;
  /** Natural height of the image in px (prevents upscaling) */
  naturalHeight: number;
}

/**
 * Accessible lightbox modal for displaying an enlarged project image.
 *
 * - Renders in a portal on `document.body` so it escapes card transforms/overflow.
 * - Never upscales the image beyond its natural pixel dimensions.
 * - Traps keyboard focus, closes on Escape or backdrop click, and returns focus
 *   to the element that opened it.
 */
const ImageModal: React.FC<ImageModalProps> = ({
  isOpen,
  onClose,
  src,
  alt,
  title,
  naturalWidth,
  naturalHeight,
}) => {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  // Track which src finished loading, so a new src shows the loader again
  // without an effect resetting state after the prop changes.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const isLoaded = loadedSrc === src;

  // Always calls the latest onClose without re-running the open/close effect
  // when the parent passes a new callback on each render.
  const handleClose = useEffectEvent(() => onClose());

  useEffect(() => {
    if (!isOpen) return;

    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleClose();
        return;
      }

      // Single focusable element inside the modal (close button): keep Tab trapped
      if (event.key === "Tab") {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActiveElementRef.current?.focus();
    };
  }, [isOpen]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <dialog
      open
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid="image-modal"
      className="fixed inset-0 z-1000 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/80 backdrop-blur-xs p-2 sm:p-3 overscroll-contain motion-safe:transition-opacity motion-safe:duration-200"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Lukk bakgrunn"
        data-testid="image-modal-backdrop"
        onClick={onClose}
        className="fixed inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0"
      />
      <div
        className="relative z-10 flex flex-col max-w-[98vw] max-h-[96vh] rounded-md bg-slate-800 border border-matrix-dark/30 shadow-2xl overflow-hidden"
        style={{
          width: `min(96vw, ${naturalWidth}px)`,
        }}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2 border-b border-slate-700/80 bg-slate-900/60">
          <h2
            id={titleId}
            className="text-base sm:text-lg font-semibold text-slate-100 truncate"
          >
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Lukk bildevisning"
            className="inline-flex items-center justify-center min-w-11 min-h-11 rounded-sm text-slate-200 hover:text-white hover:bg-slate-700/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matrix-light cursor-pointer touch-manipulation transition-colors duration-150"
          >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5 pointer-events-none"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="relative flex items-center justify-center p-2 overflow-hidden overscroll-contain bg-slate-950/60">
          {!isLoaded && (
            <output
              aria-label="Laster bilde…"
              className="pointer-events-none absolute inset-2 flex items-center justify-center rounded-xs bg-slate-800/70 motion-safe:animate-pulse"
            >
              <span className="h-8 w-8 rounded-full border-2 border-matrix-light/30 border-t-matrix-light motion-safe:animate-spin" />
            </output>
          )}
          <Image
            src={src}
            alt={alt}
            width={naturalWidth}
            height={naturalHeight}
            loading="eager"
            sizes="96vw"
            onLoad={() => setLoadedSrc(src)}
            style={{
              maxHeight: `min(calc(96vh - 4.75rem), ${naturalHeight}px)`,
            }}
            className={`w-full h-auto object-contain rounded-xs motion-safe:transition-opacity motion-safe:duration-200 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      </div>
    </dialog>,
    document.body,
  );
};

export default ImageModal;

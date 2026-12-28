"use client";

import React, { useEffect, useId, useRef, useState } from "react";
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

/** True when the pointer is outside the dialog's box, meaning on its backdrop. */
const isOutsideDialog = (event: React.PointerEvent<HTMLDialogElement>) => {
  const { left, right, top, bottom } =
    event.currentTarget.getBoundingClientRect();
  const { clientX, clientY } = event;
  return clientX < left || clientX > right || clientY < top || clientY > bottom;
};

/**
 * Lets a click on the backdrop close the dialog. Spread as an object because
 * react/no-unknown-property does not know this attribute yet.
 */
const lightDismiss = { closedby: "any" } as const;

/** Safari has no `closedby`, so it needs the pointer handlers below. */
const supportsClosedBy = () => "closedBy" in HTMLDialogElement.prototype;

/**
 * Accessible lightbox modal for displaying an enlarged project image.
 *
 * - Native modal `<dialog>`: the browser provides the top layer, inert page,
 *   Escape handling, and focus return to the element that opened it.
 * - Never upscales the image beyond its natural pixel dimensions.
 * - Closes on Escape, the close button or a click on the backdrop.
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  // Track which src finished loading, so a new src shows the loader again
  // without an effect resetting state after the prop changes.
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const isLoaded = loadedSrc === src;

  // The dialog stays mounted and only its content is conditional: closing a
  // dialog that React has already removed would not return focus.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  // The close event fires asynchronously. Strict Mode closes and reopens the
  // dialog on mount, so ignore the event if the dialog is open again.
  const handleClose = () => {
    if (!dialogRef.current?.open) onClose();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDialogElement>) => {
    pressedOutsideRef.current = !supportsClosedBy() && isOutsideDialog(event);
  };

  // Press and release must both be outside, so a drag that ends on the
  // backdrop does not close the dialog.
  const handlePointerUp = (event: React.PointerEvent<HTMLDialogElement>) => {
    if (pressedOutsideRef.current && isOutsideDialog(event)) {
      event.currentTarget.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...lightDismiss}
      aria-labelledby={titleId}
      data-testid="image-modal"
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="m-auto max-w-[98vw] max-h-[96vh] flex-col open:flex rounded-md bg-slate-800 border border-matrix-dark/30 p-0 text-inherit shadow-2xl overflow-hidden backdrop:bg-black/80 backdrop:backdrop-blur-xs"
      style={{ width: `min(96vw, ${naturalWidth}px)` }}
    >
      {isOpen && (
        <>
          <div className="flex items-center justify-between gap-4 px-4 py-2 border-b border-slate-700/80 bg-slate-900/60">
            <h2
              id={titleId}
              className="text-base sm:text-lg font-semibold text-slate-100 truncate"
            >
              {title}
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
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
        </>
      )}
    </dialog>
  );
};

export default ImageModal;

const RELOAD_STORAGE_KEY = "chunk-error-reloaded";

const CHUNK_ERROR_PATTERNS = [
  /module factory is not available/i,
  /loading (?:css )?chunk/i,
  /failed to fetch dynamically imported module/i,
];

/**
 * Checks whether an error is a client-side chunk or module factory load failure
 * typically caused by deployment skew after a new release.
 * @param {Error} error - The error caught by an error boundary
 * @returns {boolean} True when the error matches known chunk/module load failures
 */
export function isChunkLoadError(error: Error): boolean {
  if (error.name === "ChunkLoadError") {
    return true;
  }

  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(error.message));
}

/**
 * Triggers a single full-page reload when a chunk or module factory error occurs,
 * guarded by sessionStorage to prevent reload loops.
 * @param {Error} error - The error caught by an error boundary
 * @returns {boolean} True if a reload was triggered
 */
export function attemptChunkErrorReload(error: Error): boolean {
  if (!isChunkLoadError(error)) {
    return false;
  }

  try {
    if (window.sessionStorage.getItem(RELOAD_STORAGE_KEY)) {
      return false;
    }

    window.sessionStorage.setItem(RELOAD_STORAGE_KEY, "1");
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

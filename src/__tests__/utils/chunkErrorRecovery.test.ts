import {
  attemptChunkErrorReload,
  isChunkLoadError,
} from "@/utils/chunkErrorRecovery";

describe("chunkErrorRecovery", () => {
  const reloadMock = vi.fn();
  const originalLocation = window.location;

  beforeEach(() => {
    window.sessionStorage.clear();
    reloadMock.mockReset();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, reload: reloadMock },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: originalLocation,
    });
    vi.restoreAllMocks();
  });

  describe("isChunkLoadError", () => {
    it("returns true for ChunkLoadError by name", () => {
      // Arrange
      const error = new Error("Something happened");
      error.name = "ChunkLoadError";

      // Act
      const result = isChunkLoadError(error);

      // Assert
      expect(result).toBe(true);
    });

    it("returns true for Turbopack module factory error", () => {
      // Arrange
      const error = new Error(
        "Module 1234 was instantiated because it was required from module 5678, but the module factory is not available.",
      );

      // Act
      const result = isChunkLoadError(error);

      // Assert
      expect(result).toBe(true);
    });

    it("returns true for dynamic import and chunk load messages", () => {
      // Arrange
      const chunkError = new Error("Loading chunk 42 failed.");
      const cssChunkError = new Error("Loading CSS chunk 12 failed.");
      const importError = new Error(
        "Failed to fetch dynamically imported module: https://dfweb.no/x.js",
      );

      // Act
      const results = [
        isChunkLoadError(chunkError),
        isChunkLoadError(cssChunkError),
        isChunkLoadError(importError),
      ];

      // Assert
      expect(results).toEqual([true, true, true]);
    });

    it("returns false for unrelated errors", () => {
      // Arrange
      const error = new Error("Network timeout");

      // Act
      const result = isChunkLoadError(error);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("attemptChunkErrorReload", () => {
    it("does not reload for non-chunk errors", () => {
      // Arrange
      const error = new Error("Regular error");

      // Act
      const reloaded = attemptChunkErrorReload(error);

      // Assert
      expect(reloaded).toBe(false);
      expect(reloadMock).not.toHaveBeenCalled();
    });

    it("reloads once and sets sessionStorage guard for chunk errors", () => {
      // Arrange
      const error = new Error("but the module factory is not available.");

      // Act
      const firstAttempt = attemptChunkErrorReload(error);
      const secondAttempt = attemptChunkErrorReload(error);

      // Assert
      expect(firstAttempt).toBe(true);
      expect(secondAttempt).toBe(false);
      expect(reloadMock).toHaveBeenCalledTimes(1);
    });

    it("returns false when sessionStorage throws", () => {
      // Arrange
      const error = new Error("Loading chunk 99 failed.");
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("Storage disabled");
      });

      // Act
      const reloaded = attemptChunkErrorReload(error);

      // Assert
      expect(reloaded).toBe(false);
      expect(reloadMock).not.toHaveBeenCalled();
    });
  });
});

import {
  getSanityImageDimensions,
  isEnlargeableImage,
  MIN_ENLARGEABLE_WIDTH,
} from "@/utils/sanityImage";
import type { Project } from "@/types/sanity.types";

const createImage = (ref?: string): Project["projectimage"] => ({
  _type: "image",
  asset: ref ? { _ref: ref, _type: "reference" } : undefined,
});

describe("sanityImage utilities", () => {
  describe("getSanityImageDimensions", () => {
    it("extracts width and height from a valid Sanity asset _ref", () => {
      // Arrange
      const image = createImage("image-abc123def456-1280x720-png");

      // Act
      const dimensions = getSanityImageDimensions(image);

      // Assert
      expect(dimensions).toEqual({ width: 1280, height: 720 });
    });

    it("returns null when image or asset _ref is missing", () => {
      // Arrange
      const missingAsset = createImage(undefined);

      // Act
      const fromUndefined = getSanityImageDimensions(undefined);
      const fromMissingAsset = getSanityImageDimensions(missingAsset);

      // Assert
      expect(fromUndefined).toBeNull();
      expect(fromMissingAsset).toBeNull();
    });

    it("returns null when _ref does not match Sanity dimension format", () => {
      // Arrange
      const malformedImage = createImage("image-abc123-invalid");

      // Act
      const dimensions = getSanityImageDimensions(malformedImage);

      // Assert
      expect(dimensions).toBeNull();
    });

    it("returns null when width or height is zero", () => {
      // Arrange
      const zeroWidth = createImage("image-abc123-0x500-jpg");
      const zeroHeight = createImage("image-abc123-800x0-jpg");

      // Act
      const widthResult = getSanityImageDimensions(zeroWidth);
      const heightResult = getSanityImageDimensions(zeroHeight);

      // Assert
      expect(widthResult).toBeNull();
      expect(heightResult).toBeNull();
    });
  });

  describe("isEnlargeableImage", () => {
    it("returns true when natural width exceeds MIN_ENLARGEABLE_WIDTH", () => {
      // Arrange
      const largeImage = createImage("image-abc123-1200x800-webp");

      // Act
      const result = isEnlargeableImage(largeImage);

      // Assert
      expect(result).toBe(true);
    });

    it("returns false when natural width is at or below MIN_ENLARGEABLE_WIDTH", () => {
      // Arrange
      const exactThreshold = createImage(
        `image-abc123-${MIN_ENLARGEABLE_WIDTH}x400-jpg`,
      );
      const smallImage = createImage("image-abc123-400x300-jpg");

      // Act
      const exactResult = isEnlargeableImage(exactThreshold);
      const smallResult = isEnlargeableImage(smallImage);

      // Assert
      expect(exactResult).toBe(false);
      expect(smallResult).toBe(false);
    });

    it("returns false when dimensions cannot be determined", () => {
      // Arrange
      const noImage = undefined;

      // Act
      const result = isEnlargeableImage(noImage);

      // Assert
      expect(result).toBe(false);
    });

    it("respects a custom minWidth threshold", () => {
      // Arrange
      const mediumImage = createImage("image-abc123-500x300-png");

      // Act
      const aboveCustom = isEnlargeableImage(mediumImage, 400);
      const belowCustom = isEnlargeableImage(mediumImage, 500);

      // Assert
      expect(aboveCustom).toBe(true);
      expect(belowCustom).toBe(false);
    });
  });
});

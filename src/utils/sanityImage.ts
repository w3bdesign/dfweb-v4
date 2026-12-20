import type { Project } from "@/types/sanity.types";

export interface ImageDimensions {
  width: number;
  height: number;
}

/**
 * Minimum natural width (in px) required before an image is offered as
 * click-to-enlarge. Card thumbnails render up to 600px wide, so anything
 * at or below 650px would either show no meaningful enlargement or upscale.
 */
export const MIN_ENLARGEABLE_WIDTH = 650;

const SANITY_REF_DIMENSIONS_REGEX = /-(\d+)x(\d+)-[a-z0-9]+$/i;

/**
 * Extracts natural pixel dimensions from a Sanity image asset `_ref`.
 * Sanity asset references follow the format `image-<id>-<width>x<height>-<ext>`.
 */
export function getSanityImageDimensions(
  image?: Project["projectimage"],
): ImageDimensions | null {
  const ref = image?.asset?._ref;
  if (!ref) {
    return null;
  }

  const match = SANITY_REF_DIMENSIONS_REGEX.exec(ref);
  if (!match) {
    return null;
  }

  const width = Number(match[1]);
  const height = Number(match[2]);

  if (width <= 0 || height <= 0) {
    return null;
  }

  return { width, height };
}

/**
 * Returns true only when the source image has known natural dimensions
 * strictly wider than `minWidth`, ensuring enlarged views stay crisp.
 */
export function isEnlargeableImage(
  image?: Project["projectimage"],
  minWidth: number = MIN_ENLARGEABLE_WIDTH,
): boolean {
  const dimensions = getSanityImageDimensions(image);
  return dimensions !== null && dimensions.width > minWidth;
}

"use client";

import React, { useState } from "react";
import Image from "next/image";
import Button from "@/components/UI/Button.component";
import ImageModal from "@/components/UI/ImageModal.component";
import SlideUpInScroll from "@/components/Animations/SlideUpInScroll.component";

import { useMobile } from "@/hooks/useMobile";
import { urlFor } from "@/lib/sanity/client";
import {
  getSanityImageDimensions,
  isEnlargeableImage,
} from "@/utils/sanityImage";

import type { Project } from "@/types/sanity.types";

const MAX_MODAL_IMAGE_WIDTH = 1600;

interface ProsjektCardProps extends Project {
  /** Stagger delay in seconds for coordinated group animations */
  staggerDelay?: number;
}

/**
 * Renders a card displaying information about a single project.
 * Uses the Project type definition from Sanity types.
 *
 * @param {ProsjektCardProps} props - The project data object with optional stagger delay.
 * @param {string} props.name - The name of the project.
 * @param {string} [props.description] - A brief description of the project (optional).
 * @param {string} [props.subdescription] - Additional description of the project (optional).
 * @param {SanityImageObject} [props.projectimage] - The Sanity image object for the project (optional).
 * @param {Array<{url: string}>} [props.urlwww] - Array of website URL objects for the project (optional).
 * @param {Array<{url: string}>} [props.urlgithub] - Array of GitHub URL objects for the project (optional).
 * @param {number} [props.staggerDelay=0] - Stagger delay in seconds for coordinated group animations.
 * @returns {JSX.Element} The rendered ProsjektCard component.
 */

const ProsjektCard: React.FC<ProsjektCardProps> = ({
  name,
  description,
  subdescription,
  projectimage,
  urlwww,
  urlgithub,
  staggerDelay = 0,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isMobile = useMobile();

  const imageDimensions = getSanityImageDimensions(projectimage);
  const canEnlarge =
    !isMobile &&
    Boolean(projectimage) &&
    imageDimensions !== null &&
    isEnlargeableImage(projectimage);

  const imageAlt = `Skjermbilde av prosjektet ${name}`;

  const thumbnailImage = projectimage ? (
    <Image
      className="transition-[box-shadow,filter] duration-300 ease-in-out hover:shadow-md hover:brightness-90"
      width={600}
      height={300}
      src={urlFor(projectimage)
        .width(600)
        .fit("max")
        .quality(85)
        .auto("format")
        .url()}
      alt={imageAlt}
      sizes="(max-width: 768px) 100vw, 600px"
    />
  ) : null;

  return (
    <div
      className="bg-slate-700 shadow-sm hover:shadow-lg transition-[box-shadow,border-color] duration-300 rounded-sm overflow-hidden mx-4 md:m-0 border border-matrix-dark/10 hover:border-matrix-dark/25"
      data-testid="project-card"
    >
      <SlideUpInScroll viewAmount={0.3} delay={staggerDelay}>
        <div className="relative w-full md:h-60">
          <div className="w-full h-full p-5 md:pb-[15px] relative overflow-hidden flex justify-center md:h-[350px]">
            {canEnlarge ? (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label={`Vis større bilde av ${name}`}
                className="group relative flex justify-center cursor-pointer touch-manipulation rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matrix-light"
              >
                {thumbnailImage}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 right-2 flex items-center justify-center rounded-sm bg-slate-900/75 p-1.5 text-slate-100 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity motion-safe:duration-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    <line x1="11" y1="8" x2="11" y2="14" />
                    <line x1="8" y1="11" x2="14" y2="11" />
                  </svg>
                </span>
              </button>
            ) : (
              thumbnailImage
            )}
          </div>
        </div>
        <div className="md:mt-[4.5rem] md:p-2 flex flex-col justify-between min-h-[250px] xl:min-h-[275px]">
          <h2 className="lg:mt-4 text-xl text-center font-bold py-2 text-slate-100">
            {name}
          </h2>
          <h3 className="text-base px-4 text-gray-300">{description}</h3>
          <p className="mt-4 text-sm mt-2 px-4 text-gray-300">
            {subdescription}
          </p>
          <div className="flex justify-center mt-4">
            {urlwww && urlwww.length > 0 && (
              <Button href={urlwww?.[0]?.url} renderAs="a">
                Besøk
              </Button>
            )}
            {urlgithub && urlgithub.length > 0 && (
              <Button href={urlgithub?.[0]?.url} renderAs="a">
                GitHub
              </Button>
            )}
          </div>
        </div>
      </SlideUpInScroll>
      {canEnlarge && projectimage && imageDimensions && (
        <ImageModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          src={urlFor(projectimage)
            .width(Math.min(imageDimensions.width, MAX_MODAL_IMAGE_WIDTH))
            .fit("max")
            .quality(90)
            .auto("format")
            .url()}
          alt={imageAlt}
          title={name ?? ""}
          naturalWidth={imageDimensions.width}
          naturalHeight={imageDimensions.height}
        />
      )}
    </div>
  );
};
export default ProsjektCard;

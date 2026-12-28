"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import type { Herocontent } from "@/types/sanity.types";

import Icons from "./Icons.component";
import FadeIn from "@/components/Animations/FadeIn.component";
import RotatingLoader from "@/components/Animations/RotatingLoader.component";
import MobileBackground from "./MobileBackground.component";
import MatrixCursor from "@/components/Animations/MatrixCursor.component";

const MatrixDome = dynamic(
  () => import("@/components/Animations/MatrixDome.component"),
  {
    ssr: false,
    loading: () => (
      // Phones already show MobileBackground while this loads
      <div className="hidden md:block text-center">
        <RotatingLoader />
      </div>
    ),
  },
);

/**
 * Safely retrieves hero text at a given index with a fallback.
 */
function getHeroText(
  content: Herocontent[],
  index: number,
  fallback = "",
): string {
  return content[index]?.text ?? fallback;
}

/**
 * Hero component for rendering the main hero section of the page
 * @param {Object} props - The props for the Hero component
 * @param {Herocontent[]} props.content - Array of hero content from Sanity
 * @returns {JSX.Element} The rendered Hero component
 */
const Hero = ({ content }: { content: Herocontent[] }) => {
  const heroRef = useRef<HTMLElement>(null);
  const heading = getHeroText(content, 0, "Hei!");
  const subheading = getHeroText(content, 1);
  const paragraph = getHeroText(content, 2);

  return (
    <article
      aria-label="Kontainer for animasjoner av introtekst"
      id="main-hero"
      data-testid="main-hero"
      ref={heroRef}
      className="relative flex flex-col justify-center text-lg h-[26rem] md:h-[30rem] overflow-hidden w-full"
    >
      <MatrixCursor heroRef={heroRef} />
      <MobileBackground />
      {/* On phones the canvas fades in over MobileBackground, which stays as the
          only background when reduced motion is on */}
      <div className="absolute inset-0 max-md:bottom-2 max-md:motion-reduce:hidden">
        <MatrixDome
          containerRef={heroRef}
          className="max-md:transition-opacity max-md:duration-[1500ms] max-md:starting:opacity-0"
        />
      </div>
      <div className="relative z-10">
        <div className="px-4 md:px-0" data-testid="fade-in">
          <div className="max-w-sm md:max-w-none mx-auto text-left md:text-center">
            {/* No fade: the heading is visible in the first paint */}
            <h1
              data-cy="hei"
              className="text-4xl md:text-6xl font-bold text-matrix-light text-center"
            >
              {heading}
            </h1>

            <FadeIn delay={0.15} duration={0.5}>
              <h2 className="mt-4 text-xl md:text-2xl text-slate-300 text-left md:text-center">
                {subheading}
              </h2>
            </FadeIn>

            <FadeIn delay={0.3} duration={0.5}>
              <p className="mt-4 text-lg md:text-xl text-slate-300 text-left md:text-center">
                {paragraph}
              </p>
            </FadeIn>
          </div>

          <div className="mt-4">
            <Icons />
          </div>
        </div>
      </div>
    </article>
  );
};

export default Hero;

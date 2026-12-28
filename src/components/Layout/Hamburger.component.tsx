"use client";

import type { Ref } from "react";

interface IHamburgerProps {
  onClick: () => void;
  animatetoX: boolean;
  /** Line color: "light" (white) for dark backgrounds, "dark" for light backgrounds */
  color?: "light" | "dark";
  /** id of the menu the button controls; only referenced while the menu is open */
  controls?: string;
  /** Ref to the button, used to return focus to it */
  ref?: Ref<HTMLButtonElement>;
}

const lineColors = {
  light: "bg-white",
  dark: "bg-slate-900",
} as const;

/**
 * Hamburger component used in mobile menu. Animates to a X when clicked
 * @function Hamburger
 * @param {() => void} onClick - onClick handler to respond to clicks
 * @param {boolean} animatetoX - Should the hamburger animate to a X?
 * @param {"light" | "dark"} [color="light"] - Line color for dark or light backgrounds
 * @param {string} [controls] - id of the menu the button controls
 * @param {Ref<HTMLButtonElement>} [ref] - Ref to the button, used to return focus to it
 * @returns {JSX.Element} - Rendered component
 */

const Hamburger = ({
  onClick,
  animatetoX,
  color = "light",
  controls,
  ref,
}: IHamburgerProps) => {
  const hamburgerLine = `h-1 w-10 my-1 rounded-full ${lineColors[color]} transition ease transform duration-300 not-sr-only`;

  const opacityFull = "opacity-100 group-hover:opacity-100";

  return (
    <button
      ref={ref}
      className="flex flex-col w-16 rounded-sm justify-center items-center group z-50 pr-6 relative"
      data-cy="hamburger"
      data-testid="hamburger"
      onClick={onClick}
      aria-expanded={animatetoX}
      aria-controls={animatetoX ? controls : undefined}
      aria-label={animatetoX ? "Lukk meny" : "Åpne meny"}
      type="button"
    >
      <span className="sr-only text-white text-2xl">
        {animatetoX ? "Lukk navigasjonsmeny" : "Åpne navigasjonsmeny"}
      </span>
      <span
        data-testid="hamburgerline"
        className={`${hamburgerLine} ${
          animatetoX
            ? "rotate-45 translate-y-3 opacity-100 group-hover:opacity-100"
            : opacityFull
        }`}
      />
      <span
        className={`${hamburgerLine} ${animatetoX ? "opacity-0" : opacityFull}`}
      />
      <span
        className={`${hamburgerLine} ${
          animatetoX
            ? "-rotate-45 -translate-y-3 opacity-100 group-hover:opacity-100"
            : opacityFull
        }`}
      />
    </button>
  );
};

export default Hamburger;

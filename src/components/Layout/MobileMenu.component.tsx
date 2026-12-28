"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, Variants } from "motion/react";
import * as m from "motion/react-m";

import Hamburger from "./Hamburger.component";

import type { Navigation } from "@/types/sanity.types";

type NavigationLinksArray = NonNullable<Navigation["links"]>;

const MENU_ID = "mobile-menu";
/** Wrapper around the main content and footer in src/app/layout.tsx */
const PAGE_BODY_ID = "page-body";
/** Tailwind's `md` breakpoint, where the menu is hidden with `md:hidden` */
const DESKTOP_QUERY = "(min-width: 768px)";

const menuVariants: Variants = {
  closed: {
    x: "125%",
    transition: {
      type: "spring",
      stiffness: 60,
      damping: 10,
      delay: 0.3,
    },
  },
  open: {
    x: 0,
    transition: {
      type: "spring",
      stiffness: 60,
      damping: 10,
    },
  },
};

/**
 * MobileMenu component that renders a responsive navigation menu for mobile devices.
 * While it is open the page behind it is inert, and Escape closes it.
 * @param {Object} props
 * @param {ILink[]} props.links - Array of navigation link objects
 * @returns {JSX.Element} The rendered MobileMenu component
 */

const MobileMenu: React.FC<{ links: NavigationLinksArray }> = ({ links }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const toggleMenu = () => setIsExpanded((expanded) => !expanded);
  const closeMenu = () => setIsExpanded(false);

  useEffect(() => {
    if (!isExpanded) return;

    const pageBody = document.getElementById(PAGE_BODY_ID);
    pageBody?.setAttribute("inert", "");

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsExpanded(false);
      hamburgerRef.current?.focus();
    };

    // The menu is hidden from `md` and up, so close it there. Otherwise the
    // page would stay inert with no visible way to close the menu.
    const desktopQuery = globalThis.matchMedia(DESKTOP_QUERY);
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsExpanded(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleViewportChange);

    return () => {
      pageBody?.removeAttribute("inert");
      document.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleViewportChange);
    };
  }, [isExpanded]);

  const pathname = usePathname();

  const itemVariants: Variants = {
    closed: (i: number) => ({
      x: i % 2 === 0 ? "-50%" : "50%",
      opacity: 0,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 12,
        duration: 0.25,
      },
    }),
    open: (i: number) => ({
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 12,
        delay: i * 0.25,
      },
    }),
  };

  return (
    <div
      className="z-50 md:hidden lg:hidden xl:hidden"
      data-testid="mobilemenu"
    >
      <Hamburger
        ref={hamburgerRef}
        onClick={toggleMenu}
        animatetoX={isExpanded}
        controls={MENU_ID}
      />
      <AnimatePresence>
        {isExpanded && (
          <m.div
            id={MENU_ID}
            data-testid="mobile-menu"
            data-cy="mobile-menu"
            className="fixed top-0 -left-[50vw] -right-[50vw] h-[calc(100vh+20px)] bg-gray-800 flex items-center justify-center z-40 -mt-4 overflow-y-auto scrollbar-gutter-stable"
            initial="closed"
            animate="open"
            exit="closed"
            variants={menuVariants}
          >
            <nav aria-label="Navigasjon" className="w-full">
              <m.ul
                className="w-full"
                initial="closed"
                animate="open"
                exit="closed"
                variants={{
                  open: {
                    transition: { staggerChildren: 0.07, delayChildren: 0.2 },
                  },
                  closed: {
                    transition: { staggerChildren: 0.05, staggerDirection: -1 },
                  },
                }}
              >
                {links?.map(({ title, name, href, externalLink }, index) => {
                  const linkClassName =
                    "flex w-full items-center justify-center px-2 py-2 hover:text-white transition font-semibold text-xl";

                  return (
                    <m.li
                      key={title}
                      className="block p-4 text-white mx-auto text-center border-t border-b border-gray-600 border-solid shadow-sm"
                      data-cy="mobile-menu-item"
                      custom={index}
                      variants={itemVariants}
                    >
                      {externalLink ? (
                        <a
                          aria-label={name}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          data-testid={`mobil-${name}`}
                          className={linkClassName}
                        >
                          {name}
                        </a>
                      ) : (
                        <Link
                          href={href ?? ""}
                          data-testid={`mobil-${name}`}
                          prefetch={true}
                          onClick={closeMenu}
                          className={`${linkClassName} ${
                            pathname === href
                              ? "text-[var(--matrix-light)]"
                              : ""
                          }`}
                        >
                          <div className="glitch relative" data-text={name}>
                            {name}
                            <m.span
                              className={`absolute bottom-0 left-0 h-0.5 w-full origin-left bg-current ${
                                pathname === href
                                  ? "bg-[var(--matrix-light)]"
                                  : "bg-white"
                              }`}
                              initial={{
                                scaleX: pathname === href ? 1 : 0,
                              }}
                              animate={{
                                scaleX: pathname === href ? 1 : 0,
                              }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                        </Link>
                      )}
                    </m.li>
                  );
                })}
              </m.ul>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileMenu;

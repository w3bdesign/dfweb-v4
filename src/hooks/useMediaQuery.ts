import { useCallback, useSyncExternalStore } from "react";

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Subscribes to a CSS media query.
 * Returns `false` on the server and during hydration, then the live value.
 *
 * @param query - The media query to match, e.g. "(min-width: 48rem)"
 * @returns true if the media query currently matches
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQuery = globalThis.matchMedia(query);
      mediaQuery.addEventListener("change", onChange);
      return () => mediaQuery.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => globalThis.matchMedia(query).matches,
    getServerSnapshot,
  );
}

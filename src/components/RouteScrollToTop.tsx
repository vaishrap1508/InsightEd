"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Use layoutEffect on the client to run synchronously before browser paint
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Global Route Scroll Restoration
 * Ensures every module and page opens scrolled to the top instantly,
 * while preserving browser back/forward history scroll and in-page tabs.
 */
export function RouteScrollToTop() {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);
  const isPopStateRef = useRef(false);

  // Detect browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      isPopStateRef.current = true;
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const performInstantReset = () => {
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;

    // Temporarily disable smooth scroll so the reset is strictly 0ms instant
    html.style.scrollBehavior = "auto";

    // 1. Reset inner container scroll if present
    const mainContent = document.getElementById("main-content");
    if (mainContent) {
      mainContent.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      mainContent.scrollTop = 0;
    }

    // 2. Reset window and document scroll (handles mobile & desktop viewports)
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Restore original scroll behavior on next frame
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prevScrollBehavior;
    });
  };

  // Run synchronously before paint so the page-enter animation does not jump mid-transition
  useIsomorphicLayoutEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;

      // Sensible browser back button behaviour:
      // Allow browser to restore previous scroll position on popstate
      if (isPopStateRef.current) {
        isPopStateRef.current = false;
        return;
      }

      performInstantReset();
    }
  }, [pathname]);

  // Secondary assurance effect if dynamic content resolves post-paint
  useEffect(() => {
    if (
      !isPopStateRef.current &&
      (window.scrollY > 0 || (document.getElementById("main-content")?.scrollTop ?? 0) > 0)
    ) {
      performInstantReset();
    }
  }, [pathname]);

  return null;
}


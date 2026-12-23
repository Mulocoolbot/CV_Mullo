"use client";

import { useSyncExternalStore } from "react";

function subscribeResize(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("resize", listener, { passive: true });
  return () => window.removeEventListener("resize", listener);
}

function getIsMobileSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.innerWidth < 768;
}

function getServerIsMobileSnapshot(): boolean {
  return false;
}

export function useMobileDevice(): { isMobile: boolean } {
  const isMobile = useSyncExternalStore(
    subscribeResize,
    getIsMobileSnapshot,
    getServerIsMobileSnapshot
  );

  return { isMobile };
}

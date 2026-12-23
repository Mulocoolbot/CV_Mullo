"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";

export interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  scrollTo: (target: string | HTMLElement) => void;
  isActive: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(
  null
);

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);
  const [isActive, setIsActive] = useState(false);

  const stop = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      lenisRef.current?.stop();
    }
  }, []);

  const start = useCallback(() => {
    if (lockCountRef.current <= 0) {
      return;
    }
    lockCountRef.current -= 1;
    if (lockCountRef.current === 0) {
      lenisRef.current?.start();
    }
  }, []);

  const scrollTo = useCallback((target: string | HTMLElement) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (target === "#") {
        lenis.scrollTo(0, { force: true });
        return;
      }
      if (typeof target === "string") {
        const element = document.querySelector(target);
        if (element) {
          lenis.scrollTo(element, { offset: -72, force: true });
        }
        return;
      }
      lenis.scrollTo(target, { offset: -72, force: true });
      return;
    }
    if (target === "#") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const element =
      typeof target === "string" ? document.querySelector(target) : target;
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let rafId: number | null = null;
    let disposed = false;

    const destroyLenis = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      if (!disposed) {
        setIsActive(false);
      }
    };

    const initLenis = () => {
      if (disposed || lenisRef.current || prefersReducedMotion()) {
        return;
      }
      const instance = new Lenis({
        lerp: 0.08,
        smoothWheel: true,
      });
      lenisRef.current = instance;
      if (lockCountRef.current > 0) {
        instance.stop();
      }
      setIsActive(true);

      const raf = (time: number) => {
        if (disposed || !lenisRef.current) {
          return;
        }
        lenisRef.current.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    };

    initLenis();

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        destroyLenis();
      } else {
        initLenis();
      }
    };

    const handleStopEvent = () => stop();
    const handleStartEvent = () => start();

    window.addEventListener("lenis:stop", handleStopEvent);
    window.addEventListener("lenis:start", handleStartEvent);
    if (mediaQuery && typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMotionChange);
    }

    return () => {
      disposed = true;
      window.removeEventListener("lenis:stop", handleStopEvent);
      window.removeEventListener("lenis:start", handleStartEvent);
      if (mediaQuery && typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleMotionChange);
      }
      destroyLenis();
    };
  }, [stop, start]);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ stop, start, scrollTo, isActive }),
    [stop, start, scrollTo, isActive]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const context = useContext(SmoothScrollContext);
  if (context) {
    return context;
  }
  return {
    stop: () => {},
    start: () => {},
    scrollTo: (target: string | HTMLElement) => {
      if (typeof window === "undefined") {
        return;
      }
      if (target === "#") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const element =
        typeof target === "string" ? document.querySelector(target) : target;
      if (element && typeof element.scrollIntoView === "function") {
        element.scrollIntoView({ behavior: "smooth" });
      }
    },
    isActive: false,
  };
}

export function useScrollLock(locked: boolean): void {
  const context = useContext(SmoothScrollContext);
  const stop = context?.stop;
  const start = context?.start;

  useEffect(() => {
    if (!locked || !stop || !start) {
      return;
    }
    stop();
    return () => {
      start();
    };
  }, [locked, stop, start]);
}

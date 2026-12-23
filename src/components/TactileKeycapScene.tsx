"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import { Keycap3DRig } from "@/components/keycap/Keycap3DRig";
import { KeycapStaticFallback } from "@/components/keycap/KeycapStaticFallback";
import {
  MODEL_URL,
  canUseWebGL,
  getIsMobileSnapshot,
  getKeycapLayout,
  getServerFalse,
  isEditableElement,
  subscribeNoop,
  subscribeResize,
  type KeycapLegendKey,
} from "@/components/keycap/keycapConfig";
import { usePreferences } from "@/hooks/usePreferences";

export type { KeycapLegendKey };

export interface TactileKeycapSceneProps {
  keys: KeycapLegendKey[];
  variant: "hero" | "section";
  baseRotation?: [number, number, number];
  enableKeyboardShortcut?: boolean;
  onKeyPress?: (key: KeycapLegendKey) => void;
  className?: string;
  ariaLabel: string;
  testId?: string;
}

const DEFAULT_BASE_ROTATION: [number, number, number] = [0.28, -0.22, 0];
let hasPreloadedKit = false;

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class KeycapErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function TactileKeycapScene({
  keys,
  variant,
  baseRotation = DEFAULT_BASE_ROTATION,
  enableKeyboardShortcut = false,
  onKeyPress,
  className = "",
  ariaLabel,
  testId = "tactile-keycap-scene",
}: TactileKeycapSceneProps) {
  const { theme } = usePreferences();
  const shouldReduceMotion = Boolean(useReducedMotion());
  const isMobile = useSyncExternalStore(
    subscribeResize,
    getIsMobileSnapshot,
    getServerFalse
  );
  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    canUseWebGL,
    getServerFalse
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(
    () => typeof IntersectionObserver === "undefined"
  );
  const [canvasReady, setCanvasReady] = useState(false);
  const [pressedIndices, setPressedIndices] = useState<boolean[]>(() =>
    keys.map(() => false)
  );

  const pressedIndicesRef = useRef<boolean[]>(keys.map(() => false));
  const pointerRef = useRef({ x: 0, y: 0 });
  const releaseTimersRef = useRef<Record<number, number>>({});
  const nextLIndexRef = useRef(0);
  const onKeyPressRef = useRef(onKeyPress);

  useEffect(() => {
    onKeyPressRef.current = onKeyPress;
  }, [onKeyPress]);

  useEffect(() => {
    if (webglSupported && !hasPreloadedKit && typeof useGLTF?.preload === "function") {
      hasPreloadedKit = true;
      useGLTF.preload(MODEL_URL);
    }
  }, [webglSupported]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsNearViewport(entry.isIntersecting);
          if (!entry.isIntersecting) {
            setCanvasReady(false);
          }
        }
      },
      { rootMargin: "150px", threshold: 0.01 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timers = releaseTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
    };
  }, []);

  const triggerUnitPress = useCallback(
    (index: number, durationMs = 190) => {
      const keyLabel = keys[index];
      if (!keyLabel) {
        return;
      }

      const existing = releaseTimersRef.current[index];
      if (existing !== undefined) {
        window.clearTimeout(existing);
      }

      pressedIndicesRef.current[index] = true;
      setPressedIndices((prev) => {
        const next = prev.length === keys.length ? prev.slice() : keys.map(() => false);
        next[index] = true;
        return next;
      });
      onKeyPressRef.current?.(keyLabel);

      releaseTimersRef.current[index] = window.setTimeout(() => {
        pressedIndicesRef.current[index] = false;
        setPressedIndices((prev) => {
          if (!prev[index]) {
            return prev;
          }
          const next = prev.slice();
          next[index] = false;
          return next;
        });
        delete releaseTimersRef.current[index];
      }, durationMs);
    },
    [keys]
  );

  useEffect(() => {
    if (!enableKeyboardShortcut) {
      return;
    }

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (isEditableElement(event.target)) {
        return;
      }

      const raw = event.key.toLowerCase();
      let targetLegend: KeycapLegendKey | null = null;
      if (raw === "m") {
        targetLegend = "M";
      } else if (raw === "u") {
        targetLegend = "U";
      } else if (raw === "l") {
        targetLegend = "L";
      } else if (raw === "o") {
        targetLegend = "O.";
      }

      if (!targetLegend) {
        return;
      }

      const matchingIndices: number[] = [];
      for (let i = 0; i < keys.length; i += 1) {
        if (keys[i] === targetLegend) {
          matchingIndices.push(i);
        }
      }
      if (matchingIndices.length === 0) {
        return;
      }

      let chosenIndex = matchingIndices[0];
      if (targetLegend === "L" && matchingIndices.length > 1) {
        chosenIndex = matchingIndices[nextLIndexRef.current % matchingIndices.length];
        nextLIndexRef.current = (nextLIndexRef.current + 1) % matchingIndices.length;
      }
      triggerUnitPress(chosenIndex, 200);
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [enableKeyboardShortcut, keys, triggerUnitPress]);

  const layout = useMemo(() => getKeycapLayout(keys, variant), [keys, variant]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  const handleStageKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      triggerUnitPress(0, 200);
    }
  };

  const activePressedKeys: KeycapLegendKey[] = [];
  for (let i = 0; i < keys.length; i += 1) {
    if (pressedIndices[i]) {
      activePressedKeys.push(keys[i]);
    }
  }
  const anyPressed = activePressedKeys.length > 0;

  const fallback = (
    <KeycapStaticFallback
      keys={keys}
      variant={variant}
      theme={theme}
      pressedIndices={pressedIndices}
      onUnitPress={(index) => triggerUnitPress(index, 190)}
    />
  );

  const shouldMountCanvas = webglSupported && isNearViewport;

  return (
    <div
      ref={containerRef}
      data-testid={testId}
      data-variant={variant}
      data-keys={keys.join(",")}
      data-theme-mode={theme}
      data-mobile-optimized={isMobile ? "true" : "false"}
      data-pressed={anyPressed ? "true" : "false"}
      data-pressed-keys={activePressedKeys.join(",")}
      role={keys.length === 1 ? "button" : "group"}
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={() => triggerUnitPress(0, 190)}
      onKeyDown={handleStageKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative cursor-pointer select-none rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${className}`}
    >
      {shouldMountCanvas ? (
        <KeycapErrorBoundary fallback={fallback}>
          {!canvasReady && (
            <div className="pointer-events-none absolute inset-0">
              {fallback}
            </div>
          )}
          <Canvas
            shadows
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            camera={{ position: layout.cameraPosition, fov: layout.fov }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
            onCreated={() => {
              requestAnimationFrame(() => setCanvasReady(true));
            }}
            className="h-full w-full"
          >
            <Suspense fallback={null}>
              <Keycap3DRig
                keys={keys}
                layout={layout}
                baseRotation={baseRotation}
                theme={theme}
                pressedIndicesRef={pressedIndicesRef}
                pointerRef={pointerRef}
                reducedMotion={shouldReduceMotion}
                isMobile={isMobile}
                onUnitPress={(index) => triggerUnitPress(index, 190)}
              />
            </Suspense>
          </Canvas>
        </KeycapErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}

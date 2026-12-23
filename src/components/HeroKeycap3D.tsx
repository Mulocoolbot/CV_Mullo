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
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { usePreferences } from "@/hooks/usePreferences";
import type { ThemeMode } from "@/types/cv";
import { getAssetPath } from "@/utils/assetPath";

const MODEL_URL = getAssetPath("/models/mullo-keycap.glb");

const BASE_ROT_X = 0.42;
const BASE_ROT_Y = -0.46;
const TILT_MAX_X = 0.14;
const TILT_MAX_Y = 0.18;
const PRESS_DEPTH = -0.14;
const SPRING_STIFFNESS = 220;
const SPRING_DAMPING = 20;

interface MaterialPalette {
  base: { color: string; metalness: number; roughness: number };
  cap: { color: string; metalness: number; roughness: number };
  legend: { color: string; metalness: number; roughness: number };
}

const KEYCAP_PALETTES: Record<ThemeMode, MaterialPalette> = {
  dark: {
    base: { color: "#282C32", metalness: 0.68, roughness: 0.36 },
    cap: { color: "#24272B", metalness: 0.05, roughness: 0.5 },
    legend: { color: "#F4F3EF", metalness: 0.02, roughness: 0.42 },
  },
  light: {
    base: { color: "#363A40", metalness: 0.62, roughness: 0.36 },
    cap: { color: "#ECEAE2", metalness: 0.03, roughness: 0.54 },
    legend: { color: "#1A1C1A", metalness: 0.02, roughness: 0.44 },
  },
};

let cachedWebglSupport: boolean | null = null;

function canUseWebGL(): boolean {
  if (typeof window === "undefined" || typeof WebGLRenderingContext === "undefined") {
    return false;
  }
  if (cachedWebglSupport !== null) {
    return cachedWebglSupport;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    cachedWebglSupport = Boolean(gl);
    return cachedWebglSupport;
  } catch {
    cachedWebglSupport = false;
    return false;
  }
}

function subscribeNoop(): () => void {
  return () => {};
}

function subscribeResize(onStoreChange: () => void): () => void {
  window.addEventListener("resize", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
  };
}

function getIsMobileSnapshot(): boolean {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

function getServerFalse(): boolean {
  return false;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class KeycapErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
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

interface KeycapModelProps {
  theme: ThemeMode;
  pressedRef: React.MutableRefObject<boolean>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

function KeycapModel({
  theme,
  pressedRef,
  pointerRef,
  reducedMotion,
}: KeycapModelProps) {
  const gltf = useGLTF(MODEL_URL);
  const rootRef = useRef<THREE.Group>(null);
  const travelGroupRef = useRef<THREE.Group>(null);
  const springYRef = useRef(0);
  const springVelRef = useRef(0);
  const rotXRef = useRef(BASE_ROT_X);
  const rotYRef = useRef(BASE_ROT_Y);

  const { baseGeo, capGeo, legendGeo } = useMemo(() => {
    let foundBase: THREE.BufferGeometry | null = null;
    let foundCap: THREE.BufferGeometry | null = null;
    let foundLegend: THREE.BufferGeometry | null = null;

    if (gltf.scene) {
      gltf.scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.name.includes("KeycapBase")) {
            foundBase = child.geometry;
          } else if (child.name.includes("KeycapCap")) {
            foundCap = child.geometry;
          } else if (child.name.includes("KeycapLegend")) {
            foundLegend = child.geometry;
          }
        }
      });
    }

    return {
      baseGeo: foundBase,
      capGeo: foundCap,
      legendGeo: foundLegend,
    };
  }, [gltf.scene]);

  const palette = KEYCAP_PALETTES[theme];

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const root = rootRef.current;
    const travel = travelGroupRef.current;

    if (root) {
      const idleX = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.025;
      const idleY = reducedMotion ? 0 : Math.cos(state.clock.elapsedTime * 0.55) * 0.035;
      const targetRotX =
        BASE_ROT_X + idleX + (reducedMotion ? 0 : pointerRef.current.y * TILT_MAX_X);
      const targetRotY =
        BASE_ROT_Y + idleY + (reducedMotion ? 0 : pointerRef.current.x * TILT_MAX_Y);
      const damp = reducedMotion ? 1 : 1 - Math.exp(-7 * delta);

      rotXRef.current += (targetRotX - rotXRef.current) * damp;
      rotYRef.current += (targetRotY - rotYRef.current) * damp;
      root.rotation.x = rotXRef.current;
      root.rotation.y = rotYRef.current;
    }

    if (travel) {
      const targetY = pressedRef.current ? PRESS_DEPTH : 0;
      if (reducedMotion) {
        springYRef.current = targetY;
        springVelRef.current = 0;
      } else {
        const force = (targetY - springYRef.current) * SPRING_STIFFNESS;
        springVelRef.current += (force - springVelRef.current * SPRING_DAMPING) * delta;
        springYRef.current += springVelRef.current * delta;
      }
      travel.position.y = springYRef.current;
    }
  });

  if (!baseGeo || !capGeo || !legendGeo) {
    return null;
  }

  return (
    <group ref={rootRef} rotation={[BASE_ROT_X, BASE_ROT_Y, 0]} scale={0.96}>
      <mesh name="KeycapBase" geometry={baseGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={palette.base.color}
          metalness={palette.base.metalness}
          roughness={palette.base.roughness}
        />
      </mesh>
      <group ref={travelGroupRef}>
        <mesh name="KeycapCap" geometry={capGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color={palette.cap.color}
            metalness={palette.cap.metalness}
            roughness={palette.cap.roughness}
          />
        </mesh>
        <mesh name="KeycapLegend" geometry={legendGeo}>
          <meshStandardMaterial
            color={palette.legend.color}
            metalness={palette.legend.metalness}
            roughness={palette.legend.roughness}
          />
        </mesh>
      </group>
    </group>
  );
}

interface StaticKeycapFallbackProps {
  theme: ThemeMode;
  isPressed: boolean;
}

function StaticKeycapFallback({ theme, isPressed }: StaticKeycapFallbackProps) {
  const isDark = theme === "dark";
  const baseFill = isDark ? "#1D2024" : "#2C2E31";
  const baseEdge = isDark ? "#2E3339" : "#3E4246";
  const capTop = isDark ? "#282B30" : "#ECEAE2";
  const capSide = isDark ? "#1A1C20" : "#CFCBC0";
  const capRim = isDark ? "#3B4048" : "#F8F6F0";
  const legendColor = isDark ? "#F4F3EF" : "#1A1C1A";

  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <div
        className={`relative w-full max-w-[260px] transition-transform duration-150 ease-out ${
          isPressed ? "translate-y-1.5 scale-[0.985]" : "translate-y-0"
        }`}
      >
        <svg
          viewBox="0 0 260 220"
          className="h-auto w-full select-none"
          aria-hidden="true"
        >
          <ellipse
            cx="130"
            cy="192"
            rx="92"
            ry="18"
            fill={isDark ? "#000000" : "#121311"}
            opacity={isDark ? "0.45" : "0.14"}
          />
          <path
            d="M36 122 L130 70 L224 122 L224 148 L130 198 L36 148 Z"
            fill={baseFill}
            stroke={baseEdge}
            strokeWidth="1.5"
          />
          <path
            d="M44 122 L130 76 L216 122 L130 168 Z"
            fill={isDark ? "#121417" : "#1F2124"}
          />
          <g
            style={{
              transform: isPressed ? "translateY(9px)" : "translateY(0px)",
              transition: "transform 130ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <path
              d="M52 108 L68 58 L130 28 L192 58 L208 108 L130 150 Z"
              fill={capSide}
            />
            <path
              d="M68 58 L130 28 L192 58 L130 92 Z"
              fill={capTop}
              stroke={capRim}
              strokeWidth="1.5"
            />
            <path
              d="M68 58 L130 92 L130 150 L52 108 Z"
              fill={isDark ? "#202328" : "#DFDCD3"}
            />
            <path
              d="M192 58 L130 92 L130 150 L208 108 Z"
              fill={isDark ? "#181A1E" : "#C4BFB3"}
            />
            <g transform="translate(130,60) scale(1,0.56) rotate(-45)">
              <path
                d="M-22 20 V-20 H-12 L0 -1 L12 -20 H22 V20 H13 V-4 L2 13 H-2 L-13 -4 V20 Z"
                fill={legendColor}
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

export function HeroKeycap3D() {
  const { lang, theme } = usePreferences();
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
  const [isPressed, setIsPressed] = useState(false);

  const pressedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const releaseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (webglSupported && typeof useGLTF?.preload === "function") {
      useGLTF.preload(MODEL_URL);
    }
  }, [webglSupported]);

  const triggerPress = useCallback((durationMs = 190) => {
    if (releaseTimerRef.current !== null) {
      window.clearTimeout(releaseTimerRef.current);
    }
    pressedRef.current = true;
    setIsPressed(true);
    releaseTimerRef.current = window.setTimeout(() => {
      pressedRef.current = false;
      setIsPressed(false);
      releaseTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (isEditableElement(event.target)) {
        return;
      }
      if (event.key === "m" || event.key === "M") {
        triggerPress(200);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
      if (releaseTimerRef.current !== null) {
        window.clearTimeout(releaseTimerRef.current);
      }
    };
  }, [triggerPress]);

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
      triggerPress(200);
    }
  };

  const fallback = <StaticKeycapFallback theme={theme} isPressed={isPressed} />;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        data-testid="card-3d-canvas"
        data-theme-mode={theme}
        data-mobile-optimized={isMobile ? "true" : "false"}
        data-pressed={isPressed ? "true" : "false"}
        role="button"
        tabIndex={0}
        aria-label={
          lang === "id"
            ? "Keycap mekanikal 3D huruf M. Klik atau tekan tombol M untuk menekan."
            : "Interactive 3D mechanical keycap labeled M. Click or press the M key."
        }
        onClick={() => triggerPress(190)}
        onKeyDown={handleStageKeyDown}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-[300px] w-full cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-2xl sm:h-[360px] lg:h-[400px]"
      >
        {webglSupported ? (
          <KeycapErrorBoundary fallback={fallback}>
            <Canvas
              shadows
              dpr={isMobile ? [1, 1.5] : [1, 2]}
              camera={{ position: [0, 1.9, 5.15], fov: 32 }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              }}
              className="h-full w-full"
            >
              <ambientLight intensity={theme === "dark" ? 0.52 : 0.68} />
              <directionalLight
                position={[3.5, 5.2, 4.0]}
                intensity={theme === "dark" ? 1.55 : 1.35}
                color="#FFF9EE"
                castShadow
                shadow-mapSize-width={isMobile ? 512 : 1024}
                shadow-mapSize-height={isMobile ? 512 : 1024}
              />
              <directionalLight
                position={[-4.2, 2.5, -2.5]}
                intensity={theme === "dark" ? 0.95 : 0.62}
                color="#BFD7FF"
              />
              <directionalLight
                position={[0.5, 1.2, -4.0]}
                intensity={theme === "dark" ? 0.6 : 0.35}
                color="#E8F0FF"
              />

              <Environment resolution={128} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={theme === "dark" ? 1.9 : 1.5}
                  position={[0, 5, 1]}
                  rotation={[Math.PI / 2, 0, 0]}
                  scale={[6, 6, 1]}
                  color="#FFFDF8"
                />
                <Lightformer
                  form="rect"
                  intensity={theme === "dark" ? 1.4 : 1.0}
                  position={[-5, 2, 2]}
                  rotation={[0, Math.PI / 2.2, 0]}
                  scale={[4, 3, 1]}
                  color="#CFE0FF"
                />
                <Lightformer
                  form="rect"
                  intensity={theme === "dark" ? 1.6 : 0.9}
                  position={[5, 3, -2]}
                  rotation={[0, -Math.PI / 2.2, 0]}
                  scale={[4, 3, 1]}
                  color="#F5F2EA"
                />
                <Lightformer
                  form="rect"
                  intensity={0.45}
                  position={[0, -3, 3]}
                  rotation={[-Math.PI / 2.5, 0, 0]}
                  scale={[5, 3, 1]}
                  color="#E8E4DA"
                />
              </Environment>

              <Suspense fallback={null}>
                <KeycapModel
                  theme={theme}
                  pressedRef={pressedRef}
                  pointerRef={pointerRef}
                  reducedMotion={shouldReduceMotion}
                />
              </Suspense>

              <ContactShadows
                position={[0, -0.5, 0]}
                opacity={theme === "dark" ? 0.55 : 0.24}
                scale={5.2}
                blur={2.4}
                far={2.4}
                resolution={isMobile ? 128 : 256}
                frames={1}
              />
            </Canvas>
          </KeycapErrorBoundary>
        ) : (
          fallback
        )}
      </div>

      <p
        data-testid="keycap-hint"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-[#5C5E58] dark:text-[#9A9C95]"
      >
        <span>{lang === "id" ? "Klik atau tekan" : "Click or press"}</span>
        <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-[#DFDDD5] bg-[#FFFFFF] px-1.5 font-mono text-[10px] font-semibold text-[#121311] shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:border-[#2E312D] dark:bg-[#1E211E] dark:text-[#F4F3EF]">
          M
        </kbd>
      </p>
    </div>
  );
}

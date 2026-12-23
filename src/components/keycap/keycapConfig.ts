import type { ThemeMode } from "@/types/cv";
import { getAssetPath } from "@/utils/assetPath";

export type KeycapLegendKey = "M" | "U" | "L" | "O.";

export const MODEL_URL = getAssetPath("/models/mullo-keycap-kit.glb");

export const LEGEND_MESH_NAMES: Record<KeycapLegendKey, string> = {
  M: "Legend_M",
  U: "Legend_U",
  L: "Legend_L",
  "O.": "Legend_ODot",
};

export interface MaterialSpec {
  color: string;
  metalness: number;
  roughness: number;
}

export interface MaterialPalette {
  base: MaterialSpec;
  cap: MaterialSpec;
  legend: MaterialSpec;
}

export const KEYCAP_PALETTES: Record<ThemeMode, MaterialPalette> = {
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

export const KEY_PITCH = 2.38;
export const TILT_MAX_X = 0.13;
export const TILT_MAX_Y = 0.17;
export const PRESS_DEPTH = -0.14;
export const SPRING_STIFFNESS = 220;
export const SPRING_DAMPING = 20;

export interface KeycapLayout {
  positions: Array<[number, number, number]>;
  cameraPosition: [number, number, number];
  fov: number;
  shadowScale: number;
  clusterOffset: [number, number, number];
}

export function getKeycapLayout(
  keys: KeycapLegendKey[],
  variant: "hero" | "section"
): KeycapLayout {
  if (keys.length === 1) {
    return {
      positions: [[0, 0, 0]],
      cameraPosition: [0, 1.65, 4.75],
      fov: 32,
      shadowScale: 4.8,
      clusterOffset: [0, 0, 0],
    };
  }

  if (keys.length === 2) {
    return {
      positions: [
        [-KEY_PITCH * 0.5, 0, 0],
        [KEY_PITCH * 0.5, 0, 0],
      ],
      cameraPosition: [0, 1.9, 5.5],
      fov: 34,
      shadowScale: 7.2,
      clusterOffset: [0, 0, 0],
    };
  }

  if (variant === "hero" && keys.length === 5) {
    return {
      positions: [
        [-2.38, 0, -1.2],
        [0, 0, -1.2],
        [2.38, 0, -1.2],
        [-0.78, 0, 1.2],
        [1.6, 0, 1.2],
      ],
      cameraPosition: [0, 3.8, 10.8],
      fov: 32,
      shadowScale: 11.0,
      clusterOffset: [-0.1, 0.08, 0],
    };
  }

  const totalSpan = (keys.length - 1) * KEY_PITCH;
  const startX = -totalSpan * 0.5;
  return {
    positions: keys.map((_, index) => [startX + index * KEY_PITCH, 0, 0]),
    cameraPosition: [0, 1.85 + keys.length * 0.35, 3.8 + keys.length * 1.9],
    fov: 33,
    shadowScale: 3.4 + keys.length * 2.1,
    clusterOffset: [0, 0, 0],
  };
}

let cachedWebglSupport: boolean | null = null;

export function canUseWebGL(): boolean {
  if (
    typeof window === "undefined" ||
    typeof WebGLRenderingContext === "undefined"
  ) {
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

export function isEditableElement(target: EventTarget | null): boolean {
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

export function subscribeNoop(): () => void {
  return () => {};
}

export function subscribeResize(onStoreChange: () => void): () => void {
  window.addEventListener("resize", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
  };
}

export function getIsMobileSnapshot(): boolean {
  return typeof window !== "undefined" && window.innerWidth < 768;
}

export function getServerFalse(): boolean {
  return false;
}

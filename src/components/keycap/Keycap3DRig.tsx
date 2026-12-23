"use client";

import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  KEYCAP_PALETTES,
  LEGEND_MESH_NAMES,
  MODEL_URL,
  PRESS_DEPTH,
  SPRING_DAMPING,
  SPRING_STIFFNESS,
  TILT_MAX_X,
  TILT_MAX_Y,
  type KeycapLayout,
  type KeycapLegendKey,
} from "@/components/keycap/keycapConfig";
import type { ThemeMode } from "@/types/cv";

interface KeycapGeometryKit {
  baseGeo: THREE.BufferGeometry | null;
  capGeo: THREE.BufferGeometry | null;
  legendGeos: Partial<Record<KeycapLegendKey, THREE.BufferGeometry>>;
}

interface KeycapClusterModelProps {
  keys: KeycapLegendKey[];
  layout: KeycapLayout;
  baseRotation: [number, number, number];
  theme: ThemeMode;
  pressedIndicesRef: MutableRefObject<boolean[]>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  onUnitPress: (index: number) => void;
}

function KeycapClusterModel({
  keys,
  layout,
  baseRotation,
  theme,
  pressedIndicesRef,
  pointerRef,
  reducedMotion,
  onUnitPress,
}: KeycapClusterModelProps) {
  const gltf = useGLTF(MODEL_URL);
  const rootRef = useRef<THREE.Group>(null);
  const travelGroupsRef = useRef<Array<THREE.Group | null>>([]);
  const springYsRef = useRef<number[]>([]);
  const springVelsRef = useRef<number[]>([]);
  const rotXRef = useRef(baseRotation[0]);
  const rotYRef = useRef(baseRotation[1]);
  const rotZRef = useRef(baseRotation[2]);

  const kit = useMemo<KeycapGeometryKit>(() => {
    let foundBase: THREE.BufferGeometry | null = null;
    let foundCap: THREE.BufferGeometry | null = null;
    const foundLegends: Partial<Record<KeycapLegendKey, THREE.BufferGeometry>> =
      {};

    if (gltf.scene) {
      gltf.scene.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) {
          return;
        }
        if (child.name.includes("KeycapBase")) {
          foundBase = child.geometry;
        } else if (child.name.includes("KeycapCap")) {
          foundCap = child.geometry;
        } else {
          for (const key of Object.keys(LEGEND_MESH_NAMES) as KeycapLegendKey[]) {
            if (child.name.includes(LEGEND_MESH_NAMES[key])) {
              foundLegends[key] = child.geometry;
            }
          }
        }
      });
    }

    return {
      baseGeo: foundBase,
      capGeo: foundCap,
      legendGeos: foundLegends,
    };
  }, [gltf.scene]);

  const palette = KEYCAP_PALETTES[theme];
  const baseRotX = baseRotation[0];
  const baseRotY = baseRotation[1];
  const baseRotZ = baseRotation[2];

  useFrame((state, rawDelta) => {
    const delta = rawDelta > 0.05 ? 0.05 : rawDelta;
    const root = rootRef.current;

    if (root) {
      const elapsed = state.clock.elapsedTime;
      const idleX = reducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.022;
      const idleY = reducedMotion ? 0 : Math.cos(elapsed * 0.5) * 0.03;
      const targetRotX =
        baseRotX + idleX + (reducedMotion ? 0 : pointerRef.current.y * TILT_MAX_X);
      const targetRotY =
        baseRotY + idleY + (reducedMotion ? 0 : pointerRef.current.x * TILT_MAX_Y);
      const damp = reducedMotion ? 1 : 1 - Math.exp(-7 * delta);

      rotXRef.current += (targetRotX - rotXRef.current) * damp;
      rotYRef.current += (targetRotY - rotYRef.current) * damp;
      rotZRef.current += (baseRotZ - rotZRef.current) * damp;

      root.rotation.x = rotXRef.current;
      root.rotation.y = rotYRef.current;
      root.rotation.z = rotZRef.current;
    }

    const pressedFlags = pressedIndicesRef.current;
    const travelGroups = travelGroupsRef.current;
    const springYs = springYsRef.current;
    const springVels = springVelsRef.current;

    for (let i = 0; i < keys.length; i += 1) {
      const group = travelGroups[i];
      if (!group) {
        continue;
      }
      const targetY = pressedFlags[i] ? PRESS_DEPTH : 0;
      let posY = springYs[i] ?? 0;
      let velY = springVels[i] ?? 0;

      if (reducedMotion) {
        posY = targetY;
        velY = 0;
      } else {
        const force = (targetY - posY) * SPRING_STIFFNESS;
        velY += (force - velY * SPRING_DAMPING) * delta;
        posY += velY * delta;
      }

      springYs[i] = posY;
      springVels[i] = velY;
      group.position.y = posY;
    }
  });

  const { baseGeo, capGeo, legendGeos } = kit;
  if (!baseGeo || !capGeo) {
    return null;
  }

  return (
    <group ref={rootRef} rotation={baseRotation}>
      <group position={layout.clusterOffset}>
        {keys.map((legend, index) => {
          const position = layout.positions[index] ?? [0, 0, 0];
          const legendGeo = legendGeos[legend];

          const handleClick = (event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
            onUnitPress(index);
          };

          return (
            <group
              key={`${legend}-${index}`}
              position={position}
              onClick={handleClick}
              onPointerOver={() => {
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "";
              }}
            >
              <mesh
                name={`KeycapBase_${index}`}
                geometry={baseGeo}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  color={palette.base.color}
                  metalness={palette.base.metalness}
                  roughness={palette.base.roughness}
                />
              </mesh>
              <group
                ref={(node) => {
                  travelGroupsRef.current[index] = node;
                }}
              >
                <mesh
                  name={`KeycapCap_${index}`}
                  geometry={capGeo}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial
                    color={palette.cap.color}
                    metalness={palette.cap.metalness}
                    roughness={palette.cap.roughness}
                  />
                </mesh>
                {legendGeo && (
                  <mesh name={`KeycapLegend_${index}`} geometry={legendGeo}>
                    <meshStandardMaterial
                      color={palette.legend.color}
                      metalness={palette.legend.metalness}
                      roughness={palette.legend.roughness}
                    />
                  </mesh>
                )}
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

interface Keycap3DRigProps extends KeycapClusterModelProps {
  isMobile: boolean;
}

export function Keycap3DRig({ isMobile, theme, layout, ...rest }: Keycap3DRigProps) {
  const isDark = theme === "dark";

  return (
    <>
      <ambientLight intensity={isDark ? 0.52 : 0.68} />
      <directionalLight
        position={[3.5, 5.2, 4.0]}
        intensity={isDark ? 1.55 : 1.35}
        color="#FFF9EE"
        castShadow
        shadow-mapSize-width={isMobile ? 512 : 1024}
        shadow-mapSize-height={isMobile ? 512 : 1024}
      />
      <directionalLight
        position={[-4.2, 2.5, -2.5]}
        intensity={isDark ? 0.95 : 0.62}
        color="#BFD7FF"
      />
      <directionalLight
        position={[0.5, 1.2, -4.0]}
        intensity={isDark ? 0.6 : 0.35}
        color="#E8F0FF"
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDark ? 1.9 : 1.5}
          position={[0, 5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 6, 1]}
          color="#FFFDF8"
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.4 : 1.0}
          position={[-5, 2, 2]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[4, 3, 1]}
          color="#CFE0FF"
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 1.6 : 0.9}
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

      <KeycapClusterModel theme={theme} layout={layout} {...rest} />

      <ContactShadows
        position={[0, -0.5, 0]}
        opacity={isDark ? 0.55 : 0.24}
        scale={layout.shadowScale}
        blur={2.4}
        far={2.6}
        resolution={isMobile ? 128 : 256}
        frames={1}
      />
    </>
  );
}

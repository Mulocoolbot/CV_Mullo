"use client";

import type { ThemeMode } from "@/types/cv";
import type { KeycapLegendKey } from "@/components/keycap/keycapConfig";

interface KeycapGlyphProps {
  legend: KeycapLegendKey;
  color: string;
}

function KeycapGlyph({ legend, color }: KeycapGlyphProps) {
  if (legend === "M") {
    return (
      <path
        d="M-22 20 V-20 H-12 L0 -1 L12 -20 H22 V20 H13 V-4 L2 13 H-2 L-13 -4 V20 Z"
        fill={color}
      />
    );
  }
  if (legend === "U") {
    return (
      <path
        d="M-19 -20 H-10 V4 C-10 10 -6 13 0 13 C6 13 10 10 10 4 V-20 H19 V5 C19 16 11 21 0 21 C-11 21 -19 16 -19 5 Z"
        fill={color}
      />
    );
  }
  if (legend === "L") {
    return <path d="M-16 -20 H-6 V12 H17 V20 H-16 Z" fill={color} />;
  }
  return (
    <g fill={color}>
      <path
        fillRule="evenodd"
        d="M-6 -20 C6 -20 13 -12 13 0 C13 12 6 20 -6 20 C-18 20 -25 12 -25 0 C-25 -12 -18 -20 -6 -20 Z M-6 -12 C-12 -12 -16 -7 -16 0 C-16 7 -12 12 -6 12 C0 12 4 7 4 0 C4 -7 0 -12 -6 -12 Z"
      />
      <circle cx="21" cy="15" r="5" />
    </g>
  );
}

interface SingleFallbackUnitProps {
  legend: KeycapLegendKey;
  theme: ThemeMode;
  isPressed: boolean;
  onPress: () => void;
  sizeClass: string;
}

function SingleFallbackUnit({
  legend,
  theme,
  isPressed,
  onPress,
  sizeClass,
}: SingleFallbackUnitProps) {
  const isDark = theme === "dark";
  const baseFill = isDark ? "#1D2024" : "#2C2E31";
  const baseEdge = isDark ? "#2E3339" : "#3E4246";
  const capTop = isDark ? "#282B30" : "#ECEAE2";
  const capSide = isDark ? "#1A1C20" : "#CFCBC0";
  const capRim = isDark ? "#3B4048" : "#F8F6F0";
  const legendColor = isDark ? "#F4F3EF" : "#1A1C1A";

  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={(event) => {
        event.stopPropagation();
        onPress();
      }}
      aria-hidden="true"
      className={`relative shrink-0 cursor-pointer border-0 bg-transparent p-0 outline-none ${sizeClass}`}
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
            <KeycapGlyph legend={legend} color={legendColor} />
          </g>
        </g>
      </svg>
    </button>
  );
}

interface KeycapStaticFallbackProps {
  keys: KeycapLegendKey[];
  variant: "hero" | "section";
  theme: ThemeMode;
  pressedIndices: boolean[];
  onUnitPress: (index: number) => void;
}

export function KeycapStaticFallback({
  keys,
  variant,
  theme,
  pressedIndices,
  onUnitPress,
}: KeycapStaticFallbackProps) {
  if (variant === "hero" && keys.length === 5) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 px-2">
        <div className="flex items-center justify-center gap-1 sm:gap-2">
          {keys.slice(0, 3).map((legend, index) => (
            <SingleFallbackUnit
              key={`${legend}-${index}`}
              legend={legend}
              theme={theme}
              isPressed={Boolean(pressedIndices[index])}
              onPress={() => onUnitPress(index)}
              sizeClass="w-[92px] sm:w-[118px] lg:w-[126px]"
            />
          ))}
        </div>
        <div className="flex -mt-4 items-center justify-center gap-1 pl-8 sm:-mt-5 sm:gap-2 sm:pl-12">
          {keys.slice(3, 5).map((legend, offset) => {
            const index = offset + 3;
            return (
              <SingleFallbackUnit
                key={`${legend}-${index}`}
                legend={legend}
                theme={theme}
                isPressed={Boolean(pressedIndices[index])}
                onPress={() => onUnitPress(index)}
                sizeClass="w-[92px] sm:w-[118px] lg:w-[126px]"
              />
            );
          })}
        </div>
      </div>
    );
  }

  const sizeClass =
    keys.length === 1
      ? "w-full max-w-[140px]"
      : keys.length === 2
        ? "w-[46%] max-w-[96px]"
        : "w-[28%] max-w-[92px]";

  return (
    <div className="flex h-full w-full items-center justify-center gap-1">
      {keys.map((legend, index) => (
        <SingleFallbackUnit
          key={`${legend}-${index}`}
          legend={legend}
          theme={theme}
          isPressed={Boolean(pressedIndices[index])}
          onPress={() => onUnitPress(index)}
          sizeClass={sizeClass}
        />
      ))}
    </div>
  );
}

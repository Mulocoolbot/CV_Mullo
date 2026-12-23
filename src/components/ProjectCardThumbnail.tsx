"use client";

import { useState } from "react";
import { themeTokens } from "@/hooks/usePreferences";
import type { Language, ProjectLogoBg, ThemeMode } from "@/types/cv";
import { getAssetPath } from "@/utils/assetPath";

interface ProjectCardThumbnailProps {
  projectId: string;
  title: string;
  logo?: string;
  logoBg?: ProjectLogoBg;
  fallbackScreenshot?: string;
  screenshotCount: number;
  lang: Language;
  theme: ThemeMode;
  featured?: boolean;
}

function getLogoSurfaceClass(
  logoBg: ProjectLogoBg,
  theme: ThemeMode
): string {
  if (logoBg === "dark") {
    return "bg-[#0E1014]";
  }
  if (logoBg === "light") {
    return "bg-[#FFFFFF]";
  }
  return theme === "dark" ? "bg-[#161816]" : "bg-[#EAE8E1]";
}

export function ProjectCardThumbnail({
  projectId,
  title,
  logo,
  logoBg = "adaptive",
  fallbackScreenshot,
  screenshotCount,
  lang,
  theme,
  featured = false,
}: ProjectCardThumbnailProps) {
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
  const [failedScreenshotSrc, setFailedScreenshotSrc] = useState<string | null>(
    null
  );

  const tokens = themeTokens[theme];
  const gridBorder =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";

  const canRenderLogo = Boolean(logo) && failedLogoSrc !== logo;
  const canRenderScreenshot =
    Boolean(fallbackScreenshot) && failedScreenshotSrc !== fallbackScreenshot;

  const containerBg = canRenderLogo
    ? getLogoSurfaceClass(logoBg, theme)
    : theme === "dark"
      ? "bg-[#161816]"
      : "bg-[#EAE8E1]";

  const heightClass = featured
    ? "h-40 sm:h-52 md:h-60"
    : "h-40 sm:h-48";

  return (
    <div
      className={`relative ${heightClass} w-full overflow-hidden border-b ${gridBorder} ${containerBg}`}
    >
      {canRenderLogo && logo ? (
        <div className="flex h-full w-full items-center justify-center p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getAssetPath(logo)}
            alt={lang === "id" ? `Logo resmi ${title}` : `${title} official logo`}
            data-testid={`project-thumb-${projectId}`}
            data-thumb-mode="logo"
            data-logo-bg={logoBg}
            onError={() => setFailedLogoSrc(logo)}
            className="h-full w-full max-h-[55%] max-w-[65%] select-none object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        </div>
      ) : canRenderScreenshot && fallbackScreenshot ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={getAssetPath(fallbackScreenshot)}
          alt={title}
          data-testid={`project-thumb-${projectId}`}
          data-thumb-mode="screenshot"
          onError={() => setFailedScreenshotSrc(fallbackScreenshot)}
          className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <div
          data-testid={`project-thumb-fallback-${projectId}`}
          className={`flex h-full w-full items-center justify-center px-4 text-center font-mono text-xs font-semibold ${tokens.textMuted}`}
        >
          {title}
        </div>
      )}

      <span
        data-testid={`project-screen-count-${projectId}`}
        className="absolute top-3 right-3 rounded-full border border-white/15 bg-[#10110F]/85 px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#F4F3EF] backdrop-blur-sm"
      >
        {`${screenshotCount} ${lang === "id" ? "Layar" : "Screens"}`}
      </span>
    </div>
  );
}

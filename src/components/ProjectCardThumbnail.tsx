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
  return theme === "dark" ? "bg-[#12141A]" : "bg-[#EFECE6]";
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
}: ProjectCardThumbnailProps) {
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
  const [failedScreenshotSrc, setFailedScreenshotSrc] = useState<string | null>(
    null
  );

  const tokens = themeTokens[theme];
  const gridBorder =
    theme === "dark" ? "border-[#232329]" : "border-[#E5E3DC]";

  const canRenderLogo = Boolean(logo) && failedLogoSrc !== logo;
  const canRenderScreenshot =
    Boolean(fallbackScreenshot) && failedScreenshotSrc !== fallbackScreenshot;

  const containerBg = canRenderLogo
    ? getLogoSurfaceClass(logoBg, theme)
    : theme === "dark"
      ? "bg-[#12141A]"
      : "bg-[#EFECE6]";

  return (
    <div
      className={`relative h-40 w-full overflow-hidden border-b ${gridBorder} ${containerBg}`}
    >
      {canRenderLogo && logo ? (
        <div className="flex h-full w-full items-center justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getAssetPath(logo)}
            alt={lang === "id" ? `Logo resmi ${title}` : `${title} official logo`}
            data-testid={`project-thumb-${projectId}`}
            data-thumb-mode="logo"
            data-logo-bg={logoBg}
            onError={() => setFailedLogoSrc(logo)}
            className="h-full w-full max-h-[55%] max-w-[65%] select-none object-contain transition-transform duration-200 ease-out group-hover:scale-105"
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
          className="h-40 w-full object-cover object-top transition-transform duration-200 ease-out group-hover:scale-[1.02]"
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
        className="absolute top-2.5 right-2.5 border border-white/15 bg-[#0A0A0C]/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white"
      >
        {`${screenshotCount} ${lang === "id" ? "Layar" : "Screens"}`}
      </span>
    </div>
  );
}

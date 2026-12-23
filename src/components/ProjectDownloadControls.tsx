"use client";

import {
  AlertCircle,
  CheckCircle2,
  Download,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { formatAssetSizeMb, useMfitRelease } from "@/hooks/useMfitRelease";
import { themeTokens } from "@/hooks/usePreferences";
import type { Language, ProjectDownloadConfig, ThemeMode } from "@/types/cv";

interface ProjectCardDownloadButtonProps {
  projectId: string;
  config: ProjectDownloadConfig;
  lang: Language;
}

export function ProjectCardDownloadButton({
  projectId,
  config,
  lang,
}: ProjectCardDownloadButtonProps) {
  const release = useMfitRelease(config);

  if (!release.primaryAsset) {
    return null;
  }

  return (
    <a
      href={release.primaryAsset.downloadUrl}
      download={release.primaryAsset.fileName}
      rel="noopener noreferrer"
      data-testid={`btn-download-${projectId}`}
      className="inline-flex min-h-[44px] sm:min-h-[40px] w-full min-w-0 items-center justify-between gap-1.5 rounded-lg border border-[#2563EB] bg-[#2563EB] px-3 py-2 text-xs font-medium text-white transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out hover:bg-[#1D4ED8] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
    >
      <span className="inline-flex min-w-0 items-center gap-1.5">
        <Download aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate text-left leading-tight">
          {lang === "id" ? `Unduh ${config.appName}` : `Download ${config.appName}`}
        </span>
      </span>

      <span
        data-testid={`badge-version-${projectId}`}
        className={`shrink-0 rounded border border-white/20 bg-black/25 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums ${
          release.status === "loading" ? "animate-pulse" : ""
        }`}
      >
        {release.version}
      </span>
    </a>
  );
}

interface ProjectModalDownloadSectionProps {
  projectId: string;
  config: ProjectDownloadConfig;
  lang: Language;
  theme: ThemeMode;
}

export function ProjectModalDownloadSection({
  projectId,
  config,
  lang,
  theme,
}: ProjectModalDownloadSectionProps) {
  const release = useMfitRelease(config);
  const tokens = themeTokens[theme];
  const gridBorder =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const accentText =
    theme === "dark" ? "text-[#60A5FA]" : "text-[#2563EB]";
  const secondaryButtonClass =
    theme === "dark"
      ? "border-[#262825] bg-[#1E211E] text-[#F4F3EF] hover:border-[#60A5FA]"
      : "border-[#DFDDD5] bg-white text-[#121311] hover:border-[#2563EB]";

  return (
    <div
      data-testid={`modal-download-section-${projectId}`}
      className={`space-y-3 rounded-xl border p-4 ${tokens.bgPrimary} ${gridBorder}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h4
            className={`font-mono text-xs font-semibold uppercase tracking-wider ${accentText}`}
          >
            {lang === "id"
              ? "Unduh Installer Resmi"
              : "Official Installer Download"}
          </h4>
          <span
            data-testid={`modal-release-version-${projectId}`}
            className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${gridBorder} ${
              release.status === "loading" ? "animate-pulse" : ""
            }`}
          >
            {release.version}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {release.status === "loading" && (
            <span className={`font-mono text-[11px] animate-pulse ${tokens.textMuted}`}>
              {lang === "id"
                ? "Memuat versi terbaru..."
                : "Checking latest build..."}
            </span>
          )}

          {release.status === "ready" && (
            <span className={`inline-flex items-center gap-1 font-mono text-[11px] ${accentText}`}>
              <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>
                {lang === "id" ? "Rilis resmi terbaru" : "Latest official release"}
              </span>
            </span>
          )}

          {release.status === "fallback" && (
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 font-mono text-[11px] ${tokens.textMuted}`}>
                <AlertCircle aria-hidden="true" className="h-3.5 w-3.5" />
                <span>
                  {lang === "id"
                    ? `Paket rilis terverifikasi ${release.version}`
                    : `Verified ${release.version} fallback package`}
                </span>
              </span>
              <button
                type="button"
                data-testid={`btn-retry-release-${projectId}`}
                onClick={release.retry}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors hover:border-[#2563EB] ${gridBorder}`}
              >
                <RefreshCw aria-hidden="true" className="h-3 w-3" />
                <span>{lang === "id" ? "Coba Lagi" : "Retry"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {release.assets.length === 0 ? (
        <div className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs ${gridBorder}`}>
          <span className={tokens.textMuted}>
            {lang === "id"
              ? "Paket installer belum tersedia untuk rilis ini."
              : "No installer packages are currently available for this release."}
          </span>
          <button
            type="button"
            onClick={release.retry}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-colors hover:border-[#2563EB] ${gridBorder}`}
          >
            <RefreshCw aria-hidden="true" className="h-3 w-3" />
            <span>{lang === "id" ? "Coba Lagi" : "Retry"}</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {release.assets.map((asset) => {
            const sizeLabel = formatAssetSizeMb(asset.sizeBytes);
            const isPrimary = asset.platform === "android";

            return (
              <div
                key={asset.platform}
                className={`flex flex-col justify-between gap-3 rounded-lg border p-4 ${gridBorder}`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <Smartphone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{asset.label[lang]}</span>
                    </span>
                    <span
                      className={`break-all sm:break-normal font-mono text-[11px] tabular-nums ${tokens.textMuted}`}
                    >
                      {sizeLabel ? `${asset.fileName} · ${sizeLabel}` : asset.fileName}
                    </span>
                  </div>

                  {asset.installNote[lang] && (
                    <p className={`text-xs leading-relaxed ${tokens.textMuted}`}>
                      {asset.installNote[lang]}
                    </p>
                  )}
                </div>

                <a
                  href={asset.downloadUrl}
                  download={asset.fileName}
                  rel="noopener noreferrer"
                  data-testid={`modal-btn-download-${projectId}-${asset.platform}`}
                  className={`inline-flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isPrimary
                      ? "border-[#2563EB] bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                      : secondaryButtonClass
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Download aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-left leading-tight">
                      {lang === "id"
                        ? `Unduh ${asset.label.id}`
                        : `Download ${asset.label.en}`}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums">
                    {release.version}
                  </span>
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Maximize2,
  X,
} from "lucide-react";
import { ProjectModalDownloadSection } from "@/components/ProjectDownloadControls";
import { useScrollLock } from "@/components/SmoothScrollProvider";
import { themeTokens } from "@/hooks/usePreferences";
import type { Language, ProjectItem, ThemeMode } from "@/types/cv";
import { getAssetPath } from "@/utils/assetPath";

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  lang: Language;
  theme: ThemeMode;
  onClose: () => void;
}

export function ProjectCaseStudyModal({
  project,
  lang,
  theme,
  onClose,
}: ProjectCaseStudyModalProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  useScrollLock(Boolean(project));

  const tokens = themeTokens[theme];
  const gridBorder =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const modalSurface =
    theme === "dark"
      ? "bg-[#161816] border-[#262825]"
      : "bg-[#FFFFFF] border-[#DFDDD5]";

  useEffect(() => {
    if (!project) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" && project.screenshots.length > 0) {
        setActiveSlideIndex((prev) => (prev + 1) % project.screenshots.length);
      } else if (event.key === "ArrowLeft" && project.screenshots.length > 0) {
        setActiveSlideIndex(
          (prev) =>
            (prev - 1 + project.screenshots.length) % project.screenshots.length
        );
      } else if (event.key === "Escape") {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, isLightboxOpen, onClose]);

  if (!project) {
    return null;
  }

  const title = project.localizedTitle ? project.localizedTitle[lang] : project.title;

  const handlePrevSlide = () => {
    if (project.screenshots.length === 0) {
      return;
    }
    const total = project.screenshots.length;
    setActiveSlideIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNextSlide = () => {
    if (project.screenshots.length === 0) {
      return;
    }
    const total = project.screenshots.length;
    setActiveSlideIndex((prev) => (prev + 1) % total);
  };

  return (
    <>
      <div
        data-testid="case-study-modal"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-modal-title"
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-6"
      >
        <div
          data-lenis-prevent
          className={`max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border p-5 shadow-2xl sm:p-8 ${modalSurface} ${tokens.textPrimary}`}
        >
          <div
            className={`flex items-start justify-between gap-4 border-b pb-5 ${gridBorder}`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-0.5 font-mono text-[11px] font-medium ${gridBorder} ${tokens.secondaryText}`}
                >
                  {project.categoryLabel[lang]}
                </span>
                <span
                  className={`rounded-full border px-3 py-0.5 font-mono text-[11px] ${gridBorder} ${tokens.textMuted}`}
                >
                  {project.releaseStatus[lang]}
                </span>
              </div>

              <h3
                id="case-study-modal-title"
                className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl"
              >
                {title}
              </h3>

              <p className={`font-mono text-xs font-medium ${tokens.secondaryText}`}>
                {project.role[lang]}
              </p>
            </div>

            <button
              type="button"
              data-testid="btn-close-modal"
              aria-label={lang === "id" ? "Tutup modal" : "Close modal"}
              onClick={onClose}
              className={`rounded-full border p-2 transition-colors hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${gridBorder}`}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {project.screenshots.length > 0 && (
              <div
                data-testid="modal-screenshot-gallery"
                className={`space-y-3 rounded-xl border p-4 ${tokens.bgPrimary} ${gridBorder}`}
              >
                <div
                  className={`relative overflow-hidden rounded-lg border bg-[#0E1014] ${gridBorder}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getAssetPath(project.screenshots[activeSlideIndex])}
                    alt={project.screenshotCaptions[lang][activeSlideIndex] ?? title}
                    data-testid="modal-active-screenshot"
                    className="h-64 w-full object-contain sm:h-80"
                  />

                  <button
                    type="button"
                    data-testid="btn-prev-screen"
                    aria-label={lang === "id" ? "Layar sebelumnya" : "Previous screen"}
                    onClick={handlePrevSlide}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#10110F]/80 p-2 text-white backdrop-blur-sm transition-colors hover:bg-[#10110F]"
                  >
                    <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    data-testid="btn-next-screen"
                    aria-label={lang === "id" ? "Layar berikutnya" : "Next screen"}
                    onClick={handleNextSlide}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#10110F]/80 p-2 text-white backdrop-blur-sm transition-colors hover:bg-[#10110F]"
                  >
                    <ChevronRight aria-hidden="true" className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    data-testid="btn-open-lightbox"
                    aria-label={lang === "id" ? "Perbesar layar penuh" : "Open fullscreen"}
                    onClick={() => setIsLightboxOpen(true)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#10110F]/80 px-3 py-1 font-mono text-[11px] tabular-nums text-white backdrop-blur-sm transition-colors hover:bg-[#10110F]"
                  >
                    <Maximize2 aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>{`${activeSlideIndex + 1} / ${project.screenshots.length}`}</span>
                  </button>
                </div>

                <p
                  data-testid="modal-active-caption"
                  className={`text-center text-xs font-medium sm:text-sm ${tokens.textMuted}`}
                >
                  {project.screenshotCaptions[lang][activeSlideIndex]}
                </p>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {project.screenshots.map((shot, idx) => {
                    const isCurrent = idx === activeSlideIndex;
                    return (
                      <button
                        key={shot}
                        type="button"
                        data-testid={`btn-thumb-${idx}`}
                        aria-label={
                          project.screenshotCaptions[lang][idx] ?? `${title} ${idx + 1}`
                        }
                        aria-pressed={isCurrent}
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-all ${
                          isCurrent
                            ? "border-[#2563EB] ring-2 ring-[#2563EB]/30"
                            : `${gridBorder} opacity-65 hover:opacity-100`
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getAssetPath(shot)}
                          alt={project.screenshotCaptions[lang][idx] ?? title}
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className={`rounded-xl border p-4 ${gridBorder}`}>
                <h4
                  className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${tokens.secondaryText}`}
                >
                  {lang === "id"
                    ? "Latar Belakang & Studi Kasus"
                    : "Problem & Case Study"}
                </h4>
                <p className="mt-2 text-sm leading-relaxed opacity-90">
                  {project.caseStudyProblem[lang]}
                </p>
              </div>

              <div className={`rounded-xl border p-4 ${gridBorder}`}>
                <h4
                  className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${tokens.secondaryText}`}
                >
                  {lang === "id"
                    ? "Solusi Arsitektur & Peran Teknis"
                    : "Technical Solution & Architecture"}
                </h4>
                <p className="mt-2 text-sm leading-relaxed opacity-90">
                  {project.technicalSolution[lang]}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4
                className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${tokens.secondaryText}`}
              >
                {lang === "id" ? "Fitur Utama" : "Key Engineered Features"}
              </h4>
              <ul role="list" className="grid gap-2.5 sm:grid-cols-2">
                {project.keyFeatures[lang].map((feature, index) => {
                  const separatorIndex = feature.indexOf(": ");
                  const hasHeading = separatorIndex > 0;
                  const heading = hasHeading ? feature.slice(0, separatorIndex) : "";
                  const detail = hasHeading
                    ? feature.slice(separatorIndex + 2)
                    : feature;

                  return (
                    <li
                      key={index}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${gridBorder}`}
                    >
                      <CheckCircle2
                        aria-hidden="true"
                        className={`mt-0.5 h-4 w-4 shrink-0 ${tokens.secondaryText}`}
                      />
                      <span>
                        {hasHeading ? (
                          <>
                            <strong className="font-semibold">{heading}:</strong>{" "}
                            {detail}
                          </>
                        ) : (
                          feature
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4
                className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${tokens.secondaryText}`}
              >
                Tech Stack
              </h4>
              <ul role="list" className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <li
                    key={tech}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                      theme === "dark"
                        ? "bg-[#1E211E] text-[#F4F3EF]"
                        : "bg-[#EAE8E1] text-[#121311]"
                    }`}
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            {project.downloadConfig && (
              <ProjectModalDownloadSection
                projectId={project.id}
                config={project.downloadConfig}
                lang={lang}
                theme={theme}
              />
            )}
          </div>

          <div
            data-testid="modal-footer-actions"
            className={`mt-8 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center ${
              project.liveDemoUrl ? "sm:justify-between" : "sm:justify-end"
            } ${gridBorder}`}
          >
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`modal-link-demo-${project.id}`}
                className={`inline-flex min-h-[44px] sm:min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold transition-all duration-150 ease-out hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${tokens.tertiaryBg}`}
              >
                <Globe aria-hidden="true" className="h-4 w-4" />
                <span>Live Demo</span>
                <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              className={`inline-flex min-h-[44px] sm:min-h-[40px] w-full sm:w-auto items-center justify-center rounded-full border px-6 py-2.5 text-xs font-semibold transition-all duration-150 ease-out hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${gridBorder}`}
            >
              {lang === "id" ? "Tutup" : "Close"}
            </button>
          </div>
        </div>
      </div>

      {isLightboxOpen && (
        <div
          data-testid="screenshot-lightbox"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={project.screenshotCaptions[lang][activeSlideIndex] ?? title}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            type="button"
            data-testid="btn-close-lightbox"
            aria-label={lang === "id" ? "Tutup lightbox" : "Close lightbox"}
            onClick={() => setIsLightboxOpen(false)}
            className="absolute right-4 top-4 rounded-full border border-white/25 bg-[#10110F]/80 p-2.5 text-white transition-colors hover:bg-[#10110F] sm:right-6 sm:top-6"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>

          <div className="relative flex w-full max-w-6xl items-center justify-center">
            <button
              type="button"
              aria-label={lang === "id" ? "Layar sebelumnya" : "Previous screen"}
              onClick={handlePrevSlide}
              className="absolute left-2 z-10 rounded-full border border-white/25 bg-[#10110F]/80 p-3 text-white transition-colors hover:bg-[#10110F] sm:left-4"
            >
              <ChevronLeft aria-hidden="true" className="h-6 w-6" />
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath(project.screenshots[activeSlideIndex])}
              alt={project.screenshotCaptions[lang][activeSlideIndex] ?? title}
              className="max-h-[82vh] w-auto max-w-full object-contain"
            />

            <button
              type="button"
              aria-label={lang === "id" ? "Layar berikutnya" : "Next screen"}
              onClick={handleNextSlide}
              className="absolute right-2 z-10 rounded-full border border-white/25 bg-[#10110F]/80 p-3 text-white transition-colors hover:bg-[#10110F] sm:right-4"
            >
              <ChevronRight aria-hidden="true" className="h-6 w-6" />
            </button>
          </div>

          <p className="mt-4 max-w-3xl text-center text-sm font-medium text-zinc-200">
            {project.screenshotCaptions[lang][activeSlideIndex]}
          </p>
        </div>
      )}
    </>
  );
}

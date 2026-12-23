"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Globe,
  LayoutGrid,
  Table2,
} from "lucide-react";
import { ProjectCaseStudyModal } from "@/components/ProjectCaseStudyModal";
import { ProjectCardDownloadButton } from "@/components/ProjectDownloadControls";
import { ProjectCardThumbnail } from "@/components/ProjectCardThumbnail";
import { ProjectsIndexTable } from "@/components/ProjectsIndexTable";
import { TactileKeycapScene } from "@/components/TactileKeycapScene";
import { projectCategories, projectsData } from "@/data/projects";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { ProjectCategory, ProjectItem } from "@/types/cv";

export const OPEN_PROJECT_CASE_STUDY_EVENT = "cv:open-project-case-study";

interface PortfolioSectionProps {
  variant?: "home" | "archive";
}

type ArchiveViewMode = "cards" | "table";

export function PortfolioSection({
  variant = "home",
}: PortfolioSectionProps) {
  const { lang, theme } = usePreferences();
  const tokens = themeTokens[theme];
  const isArchive = variant === "archive";

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("all");
  const [viewMode, setViewMode] = useState<ArchiveViewMode>("cards");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [tiltedCard, setTiltedCard] = useState<{
    id: string;
    rotateX: number;
    rotateY: number;
  } | null>(null);

  useEffect(() => {
    const handleOpenProject = (event: Event) => {
      const detail = (event as CustomEvent<{ projectId?: string }>).detail;
      if (!detail?.projectId) {
        return;
      }
      const matched = projectsData.find((item) => item.id === detail.projectId);
      if (!matched) {
        return;
      }
      setActiveCategory("all");
      setSelectedProject(matched);
    };

    window.addEventListener(OPEN_PROJECT_CASE_STUDY_EVENT, handleOpenProject);
    return () => {
      window.removeEventListener(
        OPEN_PROJECT_CASE_STUDY_EVENT,
        handleOpenProject
      );
    };
  }, []);

  const gridBorder =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const cardSurface =
    theme === "dark"
      ? "border-[#262825] bg-[#161816] hover:border-[#3A3D38]"
      : "border-[#DFDDD5] bg-[#FFFFFF] hover:border-[#121311]/25 shadow-[0_1px_2px_rgba(0,0,0,0.03)]";
  const tagSurface =
    theme === "dark"
      ? "bg-[#1E211E] text-[#9A9C95]"
      : "bg-[#EAE8E1]/70 text-[#5C5E58]";

  const handleCardMouseMove = (
    event: MouseEvent<HTMLElement>,
    projectId: string
  ) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setTiltedCard({ id: projectId, rotateX: 0, rotateY: 0 });
      return;
    }
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    const clampAngle = (value: number) => Math.max(-3.5, Math.min(3.5, value));
    const rotateX = clampAngle(Number((-relY * 7).toFixed(2)));
    const rotateY = clampAngle(Number((relX * 7).toFixed(2)));
    setTiltedCard({ id: projectId, rotateX, rotateY });
  };

  const displayedProjects = useMemo(() => {
    if (!isArchive) {
      return projectsData.filter((project) => project.featured);
    }
    if (activeCategory === "all") {
      return projectsData;
    }
    return projectsData.filter((project) => project.category === activeCategory);
  }, [activeCategory, isArchive]);

  const getCategoryCount = (category: ProjectCategory) => {
    if (category === "all") {
      return projectsData.length;
    }
    return projectsData.filter((item) => item.category === category).length;
  };

  const getProjectTitle = (project: ProjectItem) =>
    project.localizedTitle ? project.localizedTitle[lang] : project.title;

  return (
    <section
      id="portfolio-section"
      data-testid="portfolio-section"
      data-variant={variant}
      className="scroll-mt-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pb-16 md:pb-24 overflow-x-clip"
    >
      <span id="projects" className="block scroll-mt-24" aria-hidden="true" />

      <div className={`border-t pt-14 md:pt-20 pb-10 space-y-8 ${gridBorder}`}>
        <div className="flex items-start justify-between gap-4 sm:items-end">
          <div className="space-y-3 min-w-0">
            <p
              className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
            >
              {isArchive
                ? lang === "id"
                  ? "01 / ARSIP PROYEK"
                  : "01 / PROJECT ARCHIVE"
                : lang === "id"
                  ? "01 / KARYA PILIHAN"
                  : "01 / SELECTED WORK"}
            </p>
            <h1
              className={
                isArchive
                  ? "text-3xl font-semibold tracking-[-0.03em] sm:text-5xl"
                  : "hidden"
              }
            >
              {lang === "id" ? "Semua Proyek" : "All Projects"}
            </h1>
            {!isArchive && (
              <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                {lang === "id" ? "Portofolio" : "Selected Projects"}
              </h2>
            )}
          </div>

          <TactileKeycapScene
            keys={["M"]}
            variant="section"
            baseRotation={[0.36, -0.34, 0.04]}
            testId="work-keycap-scene"
            className="h-20 w-20 sm:h-24 sm:w-24 shrink-0"
            ariaLabel={
              lang === "id"
                ? "Keycap 3D huruf M untuk bagian Karya"
                : "Interactive 3D keycap M for Work section"
            }
          />
        </div>

        {!isArchive ? (
          <p
            className={`max-w-[52ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
          >
            {lang === "id"
              ? `${displayedProjects.length} proyek unggulan pilihan dari total ${projectsData.length} karya produksi & eksperimen R&D.`
              : `${displayedProjects.length} featured highlights from ${projectsData.length} shipped products and R&D builds.`}
          </p>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label={
                lang === "id"
                  ? "Filter kategori proyek"
                  : "Project category filter"
              }
              className="flex flex-wrap gap-2 items-center"
            >
              {projectCategories.map((cat) => {
                const isActive = activeCategory === cat.id;
                const count = getCategoryCount(cat.id);

                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`filter-tab-${cat.id}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                      isActive
                        ? "bg-[#121311] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#10110F]"
                        : `border ${gridBorder} ${tokens.textMuted} hover:border-[#121311]/40 dark:hover:border-[#F4F3EF]/40`
                    }`}
                  >
                    <span>{cat.label[lang]}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? "opacity-75" : "opacity-60"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label={
                lang === "id" ? "Mode tampilan proyek" : "Project view mode"
              }
              className={`inline-flex w-fit items-center rounded-full border p-0.5 ${gridBorder}`}
            >
              <button
                type="button"
                data-testid="view-mode-cards"
                aria-pressed={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium transition-all duration-150 ${
                  viewMode === "cards"
                    ? "bg-[#121311] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#10110F]"
                    : `${tokens.textMuted} hover:text-[#121311] dark:hover:text-[#F4F3EF]`
                }`}
              >
                <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                data-testid="view-mode-table"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium transition-all duration-150 ${
                  viewMode === "table"
                    ? "bg-[#121311] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#10110F]"
                    : `${tokens.textMuted} hover:text-[#121311] dark:hover:text-[#F4F3EF]`
                }`}
              >
                <Table2 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Index Table</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {isArchive && viewMode === "table" ? (
        <ProjectsIndexTable
          projects={displayedProjects}
          lang={lang}
          theme={theme}
          onSelectProject={setSelectedProject}
          onResetFilter={() => setActiveCategory("all")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 w-full">
          {displayedProjects.map((project, idx) => {
            const isFeaturedLead =
              idx === 0 && displayedProjects.length % 2 === 1;
            const isTilted = tiltedCard?.id === project.id;
            const rotateX = isTilted ? tiltedCard.rotateX : 0;
            const rotateY = isTilted ? tiltedCard.rotateY : 0;
            const hasDownloadAction = Boolean(project.downloadConfig);
            const hasDemoAction = Boolean(project.liveDemoUrl);
            const hasSecondaryAction = hasDownloadAction || hasDemoAction;
            const actionCount = hasSecondaryAction ? 2 : 1;
            const actionGridClass = hasDownloadAction
              ? "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2.5"
              : hasDemoAction
                ? "grid grid-cols-2 gap-2.5"
                : "grid grid-cols-1";
            const displayIndex = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={project.id}
                data-testid={`project-card-${project.id}`}
                data-tilt-active={isTilted ? "true" : "false"}
                onMouseMove={(event) => handleCardMouseMove(event, project.id)}
                onMouseLeave={() => setTiltedCard(null)}
                style={{
                  transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                }}
                className={`group flex h-full flex-col min-w-0 max-w-full overflow-hidden rounded-2xl border transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 ${cardSurface} ${
                  isFeaturedLead ? "md:col-span-2" : ""
                }`}
              >
                <ProjectCardThumbnail
                  projectId={project.id}
                  title={getProjectTitle(project)}
                  logo={project.logo}
                  logoBg={project.logoBg}
                  fallbackScreenshot={project.screenshots[0]}
                  screenshotCount={project.screenshots.length}
                  lang={lang}
                  theme={theme}
                  featured={isFeaturedLead}
                />

                <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6 min-w-0">
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] tabular-nums ${tokens.textMuted}`}
                      >
                        {`${displayIndex} · ${project.categoryLabel[lang]}`}
                      </span>
                      <span
                        className={`font-mono text-[11px] ${tokens.textMuted}`}
                      >
                        {project.releaseStatus[lang]}
                      </span>
                    </div>

                    <h3
                      className={`font-semibold tracking-[-0.02em] break-words ${
                        isFeaturedLead
                          ? "text-xl sm:text-2xl"
                          : "text-lg sm:text-xl"
                      }`}
                    >
                      {getProjectTitle(project)}
                    </h3>

                    <p
                      className={`text-sm leading-relaxed break-words ${tokens.textMuted} ${
                        isFeaturedLead ? "max-w-[70ch]" : "line-clamp-2"
                      }`}
                    >
                      {project.shortSummary[lang]}
                    </p>

                    <ul role="list" className="flex flex-wrap gap-1.5 pt-1">
                      {project.techStack
                        .slice(0, isFeaturedLead ? 6 : 4)
                        .map((tech) => (
                          <li
                            key={tech}
                            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium ${tagSurface}`}
                          >
                            {tech}
                          </li>
                        ))}
                    </ul>
                  </div>

                  <div
                    data-testid={`project-actions-${project.id}`}
                    data-action-count={actionCount}
                    className={`mt-auto ${actionGridClass} items-stretch border-t pt-4 ${gridBorder}`}
                  >
                    <button
                      type="button"
                      data-testid={`btn-case-study-${project.id}`}
                      onClick={() => setSelectedProject(project)}
                      className={`inline-flex min-h-[44px] sm:min-h-[40px] w-full min-w-0 items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${gridBorder} ${tokens.secondaryText}`}
                    >
                      <Code2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{lang === "id" ? "Detail" : "Details"}</span>
                    </button>

                    {project.downloadConfig && (
                      <ProjectCardDownloadButton
                        projectId={project.id}
                        config={project.downloadConfig}
                        lang={lang}
                      />
                    )}

                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`link-demo-${project.id}`}
                        className={`inline-flex min-h-[44px] sm:min-h-[40px] w-full min-w-0 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-xs font-semibold transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${tokens.tertiaryBg}`}
                      >
                        <Globe aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">Live Demo</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!isArchive && (
        <div className="mt-10 flex justify-start">
          <Link
            href="/work"
            data-testid="link-view-all-projects"
            className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-150 ease-out hover:border-[#2563EB] hover:text-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${gridBorder}`}
          >
            <span className="tabular-nums">
              {lang === "id"
                ? `Lihat semua proyek (${projectsData.length})`
                : `View all projects (${projectsData.length})`}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      )}

      <ProjectCaseStudyModal
        key={selectedProject?.id ?? "closed"}
        project={selectedProject}
        lang={lang}
        theme={theme}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}

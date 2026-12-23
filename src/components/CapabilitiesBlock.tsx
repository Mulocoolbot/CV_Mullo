"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { OPEN_PROJECT_CASE_STUDY_EVENT } from "@/components/PortfolioSection";
import { ProjectCaseStudyModal } from "@/components/ProjectCaseStudyModal";
import { SkillsMatrixBlock } from "@/components/SkillsMatrixBlock";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { TactileKeycapScene } from "@/components/TactileKeycapScene";
import { capabilitiesData } from "@/data/experience";
import { projectsData } from "@/data/projects";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { ProjectItem } from "@/types/cv";

const projectsById = new Map<string, ProjectItem>(
  projectsData.map((project) => [project.id, project])
);

interface CapabilitiesBlockProps {
  variant?: "home" | "full";
}

export function CapabilitiesBlock({
  variant = "home",
}: CapabilitiesBlockProps) {
  const { lang, theme } = usePreferences();
  const { scrollTo } = useSmoothScroll();
  const tokens = themeTokens[theme];
  const isFull = variant === "full";

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const divideLine =
    theme === "dark" ? "divide-[#262825]" : "divide-[#DFDDD5]";
  const pillSurface =
    theme === "dark"
      ? "bg-[#1E211E] text-[#9A9C95]"
      : "bg-[#EAE8E1]/70 text-[#5C5E58]";

  const handleOpenProject = (project: ProjectItem) => {
    if (isFull) {
      setSelectedProject(project);
      return;
    }
    scrollTo("#projects");
    window.dispatchEvent(
      new CustomEvent(OPEN_PROJECT_CASE_STUDY_EVENT, {
        detail: { projectId: project.id },
      })
    );
  };

  const renderSeenInAndTags = (
    capId: string,
    tags: string[],
    linkedProjects: ProjectItem[]
  ) => (
    <div className="space-y-4">
      <ul role="list" className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li
            key={tag}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-medium ${pillSurface}`}
          >
            {tag}
          </li>
        ))}
      </ul>

      {linkedProjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1">
          <span
            className={`font-mono text-[11px] uppercase tracking-[0.12em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "Terlihat di:" : "Seen in:"}
          </span>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {linkedProjects.map((project) => {
              const projectTitle = project.localizedTitle
                ? project.localizedTitle[lang]
                : project.title;

              return (
                <button
                  key={project.id}
                  type="button"
                  data-testid={`capability-project-link-${capId}-${project.id}`}
                  onClick={() => handleOpenProject(project)}
                  className={`group inline-flex min-h-[36px] items-center gap-1 text-sm font-medium transition-all duration-150 ease-out hover:text-[#2563EB] hover:underline hover:underline-offset-4 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${tokens.textPrimary}`}
                >
                  <span>{projectTitle}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${tokens.secondaryText}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      id="experience"
      data-testid="capabilities-block"
      data-variant={variant}
      className={`scroll-mt-24 border-t pt-14 md:pt-20 ${dividerColor}`}
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-start justify-between gap-4 lg:block">
            <div className="space-y-3 min-w-0">
              <p
                className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
              >
                {lang === "id" ? "02 / KAPABILITAS" : "02 / CAPABILITIES"}
              </p>
              {isFull ? (
                <h1 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
                  {lang === "id" ? "Yang saya bangun" : "What I build"}
                </h1>
              ) : (
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                  {lang === "id" ? "Yang saya bangun" : "What I build"}
                </h2>
              )}
              <p
                className={`max-w-[36ch] pt-1 text-[15px] leading-relaxed ${tokens.textMuted}`}
              >
                {lang === "id"
                  ? "Lima pilar rekayasa utama yang menopang setiap proyek produksi dari web hingga aplikasi mobile."
                  : "Five core engineering disciplines applied directly across shipped web, 3D, mobile, and AI work."}
              </p>
            </div>

            <TactileKeycapScene
              keys={["U"]}
              variant="section"
              baseRotation={[0.3, 0.32, -0.04]}
              testId="capabilities-keycap-scene"
              className="h-20 w-20 shrink-0 sm:h-28 sm:w-28 lg:mt-6 lg:h-36 lg:w-36"
              ariaLabel={
                lang === "id"
                  ? "Keycap 3D huruf U untuk bagian Kapabilitas"
                  : "Interactive 3D keycap U for Capabilities section"
              }
            />
          </div>
        </div>

        <div className="lg:col-span-8 min-w-0">
          <ol className={`divide-y border-y ${divideLine} ${dividerColor}`}>
            {capabilitiesData.map((cap) => {
              const linkedProjects = cap.seenInProjectIds
                .map((id) => projectsById.get(id))
                .filter((item): item is ProjectItem => Boolean(item));

              if (!isFull) {
                const isExpanded = expandedId === cap.id;

                return (
                  <li
                    key={cap.id}
                    data-testid={`capability-row-${cap.id}`}
                    className="py-5 sm:py-6"
                  >
                    <button
                      type="button"
                      data-testid={`capability-toggle-${cap.id}`}
                      aria-expanded={isExpanded}
                      aria-controls={`capability-panel-${cap.id}`}
                      onClick={() =>
                        setExpandedId((prev) =>
                          prev === cap.id ? null : cap.id
                        )
                      }
                      className="group flex w-full flex-col items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <div className="flex w-full items-start justify-between gap-4">
                        <div className="flex items-baseline gap-4 sm:gap-5 min-w-0">
                          <span
                            data-testid={`capability-number-${cap.number}`}
                            className={`shrink-0 font-mono text-xs font-medium tabular-nums ${tokens.secondaryText}`}
                          >
                            {cap.number}
                          </span>
                          <h3 className="text-lg font-semibold tracking-[-0.025em] text-balance transition-colors group-hover:text-[#2563EB] sm:text-xl dark:group-hover:text-[#60A5FA]">
                            {cap.title[lang]}
                          </h3>
                        </div>
                        <ChevronDown
                          aria-hidden="true"
                          className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-200 ease-out ${
                            isExpanded ? "rotate-180" : "rotate-0"
                          } ${tokens.textMuted}`}
                        />
                      </div>

                      <p
                        className={`max-w-[58ch] pl-8 text-sm leading-relaxed sm:pl-9 sm:text-[15px] ${tokens.textMuted}`}
                      >
                        {cap.description[lang]}
                      </p>
                    </button>

                    {isExpanded && (
                      <div
                        id={`capability-panel-${cap.id}`}
                        data-testid={`capability-panel-${cap.id}`}
                        className="mt-5 pl-8 sm:pl-9"
                      >
                        {renderSeenInAndTags(cap.id, cap.tags, linkedProjects)}
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li
                  key={cap.id}
                  data-testid={`capability-row-${cap.id}`}
                  className="space-y-4 py-7 sm:py-8"
                >
                  <div className="flex items-baseline gap-4 sm:gap-5 min-w-0">
                    <span
                      data-testid={`capability-number-${cap.number}`}
                      className={`shrink-0 font-mono text-xs font-medium tabular-nums ${tokens.secondaryText}`}
                    >
                      {cap.number}
                    </span>
                    <h3 className="text-xl font-semibold tracking-[-0.025em] text-balance sm:text-2xl">
                      {cap.title[lang]}
                    </h3>
                  </div>

                  <div className="space-y-4 pl-8 sm:pl-9 min-w-0">
                    <p
                      className={`max-w-[60ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
                    >
                      {cap.description[lang]}
                    </p>
                    {renderSeenInAndTags(cap.id, cap.tags, linkedProjects)}
                  </div>
                </li>
              );
            })}
          </ol>

          {!isFull && (
            <div className="mt-10 flex justify-start">
              <Link
                href="/capabilities"
                data-testid="link-explore-capabilities"
                className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-150 ease-out hover:border-[#2563EB] hover:text-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${dividerColor}`}
              >
                <span>
                  {lang === "id"
                    ? "Eksplorasi kapabilitas lengkap"
                    : "Explore full capabilities"}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          )}
        </div>
      </div>

      {isFull && (
        <>
          <SkillsMatrixBlock lang={lang} theme={theme} />
          <ProjectCaseStudyModal
            key={selectedProject?.id ?? "closed"}
            project={selectedProject}
            lang={lang}
            theme={theme}
            onClose={() => setSelectedProject(null)}
          />
        </>
      )}
    </div>
  );
}

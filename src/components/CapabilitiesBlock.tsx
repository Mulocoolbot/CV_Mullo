"use client";

import { ArrowUpRight } from "lucide-react";
import { OPEN_PROJECT_CASE_STUDY_EVENT } from "@/components/PortfolioSection";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { capabilitiesData } from "@/data/experience";
import { projectsData } from "@/data/projects";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { ProjectItem } from "@/types/cv";

const projectsById = new Map<string, ProjectItem>(
  projectsData.map((project) => [project.id, project])
);

export function CapabilitiesBlock() {
  const { lang, theme } = usePreferences();
  const { scrollTo } = useSmoothScroll();
  const tokens = themeTokens[theme];

  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const divideLine =
    theme === "dark" ? "divide-[#262825]" : "divide-[#DFDDD5]";
  const pillSurface =
    theme === "dark"
      ? "bg-[#1E211E] text-[#9A9C95]"
      : "bg-[#EAE8E1]/70 text-[#5C5E58]";

  const handleOpenProject = (projectId: string) => {
    scrollTo("#projects");
    window.dispatchEvent(
      new CustomEvent(OPEN_PROJECT_CASE_STUDY_EVENT, {
        detail: { projectId },
      })
    );
  };

  return (
    <div
      id="experience"
      data-testid="capabilities-block"
      className={`scroll-mt-24 border-t pt-14 md:pt-20 ${dividerColor}`}
    >
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p
            className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "02 / KAPABILITAS" : "02 / CAPABILITIES"}
          </p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            {lang === "id" ? "Yang saya bangun" : "What I build"}
          </h2>
        </div>

        <p
          className={`max-w-[46ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
        >
          {lang === "id"
            ? "Lima pilar rekayasa utama yang menopang setiap proyek produksi dari web hingga aplikasi mobile."
            : "Five core engineering disciplines applied directly across shipped web, 3D, mobile, and AI work."}
        </p>
      </div>

      <ol className={`divide-y border-y ${divideLine} ${dividerColor}`}>
        {capabilitiesData.map((cap) => {
          const linkedProjects = cap.seenInProjectIds
            .map((id) => projectsById.get(id))
            .filter((item): item is ProjectItem => Boolean(item));

          return (
            <li
              key={cap.id}
              data-testid={`capability-row-${cap.id}`}
              className="grid grid-cols-1 gap-5 py-7 sm:py-8 lg:grid-cols-12 lg:gap-8"
            >
              <div className="flex items-baseline gap-4 sm:gap-6 lg:col-span-5 min-w-0">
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

              <div className="space-y-4 pl-8 sm:pl-10 lg:col-span-7 lg:pl-0 min-w-0">
                <p
                  className={`max-w-[60ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
                >
                  {cap.description[lang]}
                </p>

                <ul role="list" className="flex flex-wrap gap-1.5">
                  {cap.tags.map((tag) => (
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
                            data-testid={`capability-project-link-${cap.id}-${project.id}`}
                            onClick={() => handleOpenProject(project.id)}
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
            </li>
          );
        })}
      </ol>
    </div>
  );
}

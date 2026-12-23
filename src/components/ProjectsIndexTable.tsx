"use client";

import { ArrowUpRight, Code2, Download, Globe } from "lucide-react";
import { themeTokens } from "@/hooks/usePreferences";
import type { Language, ProjectItem, ThemeMode } from "@/types/cv";

interface ProjectsIndexTableProps {
  projects: ProjectItem[];
  lang: Language;
  theme: ThemeMode;
  onSelectProject: (project: ProjectItem) => void;
  onResetFilter: () => void;
}

export function ProjectsIndexTable({
  projects,
  lang,
  theme,
  onSelectProject,
  onResetFilter,
}: ProjectsIndexTableProps) {
  const tokens = themeTokens[theme];
  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const divideLine =
    theme === "dark" ? "divide-[#262825]" : "divide-[#DFDDD5]";
  const rowHover =
    theme === "dark" ? "hover:bg-[#161816]/80" : "hover:bg-[#FFFFFF]/80";
  const tagSurface =
    theme === "dark"
      ? "bg-[#1E211E] text-[#9A9C95]"
      : "bg-[#EAE8E1]/70 text-[#5C5E58]";

  if (projects.length === 0) {
    return (
      <div
        data-testid="projects-index-empty"
        className={`flex flex-col items-start gap-4 border-y py-12 ${dividerColor}`}
      >
        <p className={`text-sm ${tokens.textMuted}`}>
          {lang === "id"
            ? "Tidak ada proyek pada kategori ini."
            : "No projects found in this category."}
        </p>
        <button
          type="button"
          onClick={onResetFilter}
          className="inline-flex min-h-[40px] items-center rounded-full border border-[#2563EB] px-4 text-xs font-medium text-[#2563EB] transition-all duration-150 ease-out hover:bg-[#2563EB] hover:text-white active:scale-[0.98] dark:text-[#60A5FA]"
        >
          {lang === "id" ? "Tampilkan semua proyek" : "Show all projects"}
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="projects-index-table"
      className={`w-full overflow-x-auto border-y ${dividerColor}`}
    >
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr
            className={`border-b font-mono text-[11px] uppercase tracking-[0.12em] ${dividerColor} ${tokens.textMuted}`}
          >
            <th scope="col" className="py-3.5 pr-4 font-medium">
              {lang === "id" ? "Tahun" : "Year"}
            </th>
            <th scope="col" className="py-3.5 px-4 font-medium">
              {lang === "id" ? "Proyek" : "Project"}
            </th>
            <th scope="col" className="py-3.5 px-4 font-medium">
              {lang === "id" ? "Kategori" : "Category"}
            </th>
            <th scope="col" className="py-3.5 px-4 font-medium">
              Stack
            </th>
            <th scope="col" className="py-3.5 pl-4 text-right font-medium">
              Live Demo
            </th>
          </tr>
        </thead>

        <tbody className={`divide-y ${divideLine}`}>
          {projects.map((project) => {
            const title = project.localizedTitle
              ? project.localizedTitle[lang]
              : project.title;
            const visibleStack = project.techStack.slice(0, 3);
            const remainingCount = Math.max(
              0,
              project.techStack.length - visibleStack.length
            );
            const androidAsset = project.downloadConfig?.fallbackAssets.find(
              (asset) => asset.platform === "android"
            );

            return (
              <tr
                key={project.id}
                data-testid={`table-row-${project.id}`}
                className={`transition-colors duration-150 ${rowHover}`}
              >
                <td
                  className={`py-4 pr-4 align-top font-mono text-xs tabular-nums ${tokens.textMuted}`}
                >
                  {project.year ?? "—"}
                </td>

                <td className="py-4 px-4 align-top min-w-[220px]">
                  <button
                    type="button"
                    data-testid={`table-btn-case-study-${project.id}`}
                    onClick={() => onSelectProject(project)}
                    className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    <span className="block text-sm font-semibold tracking-[-0.015em] transition-colors group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA]">
                      {title}
                    </span>
                    <span
                      className={`mt-1 block max-w-[42ch] text-xs leading-relaxed line-clamp-2 ${tokens.textMuted}`}
                    >
                      {project.shortSummary[lang]}
                    </span>
                  </button>
                </td>

                <td
                  className={`py-4 px-4 align-top text-xs leading-snug ${tokens.textMuted}`}
                >
                  {project.categoryLabel[lang]}
                </td>

                <td className="py-4 px-4 align-top">
                  <ul role="list" className="flex flex-wrap gap-1.5">
                    {visibleStack.map((tech) => (
                      <li
                        key={tech}
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium ${tagSurface}`}
                      >
                        {tech}
                      </li>
                    ))}
                    {remainingCount > 0 && (
                      <li
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] tabular-nums ${tokens.textMuted}`}
                      >
                        {`+${remainingCount}`}
                      </li>
                    )}
                  </ul>
                </td>

                <td className="py-4 pl-4 align-top text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-2">
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`table-link-demo-${project.id}`}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 font-mono text-[11px] font-semibold transition-all duration-150 ease-out hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${tokens.tertiaryBg}`}
                      >
                        <Globe aria-hidden="true" className="h-3 w-3 shrink-0" />
                        <span>Live Demo</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0"
                        />
                      </a>
                    )}

                    {!project.liveDemoUrl && androidAsset && (
                      <a
                        href={androidAsset.downloadUrl}
                        download={androidAsset.fileName}
                        data-testid={`table-link-download-${project.id}`}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 font-mono text-[11px] font-medium transition-all duration-150 ease-out hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${dividerColor} ${tokens.secondaryText}`}
                      >
                        <Download aria-hidden="true" className="h-3 w-3 shrink-0" />
                        <span>APK</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      aria-label={
                        lang === "id"
                          ? `Lihat detail ${title}`
                          : `View ${title} details`
                      }
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 font-mono text-[11px] font-medium transition-all duration-150 ease-out hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${dividerColor} ${tokens.textMuted}`}
                    >
                      <Code2 aria-hidden="true" className="h-3 w-3 shrink-0" />
                      <span>{lang === "id" ? "Detail" : "Details"}</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

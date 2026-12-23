"use client";

import { skillCategories, skillsData } from "@/data/experience";
import { themeTokens } from "@/hooks/usePreferences";
import type { Language, ThemeMode } from "@/types/cv";

interface SkillsMatrixBlockProps {
  lang: Language;
  theme: ThemeMode;
}

export function SkillsMatrixBlock({ lang, theme }: SkillsMatrixBlockProps) {
  const tokens = themeTokens[theme];
  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const cardSurface =
    theme === "dark"
      ? "border-[#262825] bg-[#161816]"
      : "border-[#DFDDD5] bg-[#FFFFFF]";
  const badgeSurface =
    theme === "dark"
      ? "bg-[#1E211E] text-[#9A9C95]"
      : "bg-[#EAE8E1]/70 text-[#5C5E58]";

  const groups = skillCategories
    .filter((cat) => cat.id !== "all")
    .map((cat) => ({
      category: cat,
      items: skillsData.filter((skill) => skill.category === cat.id),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div
      data-testid="full-skills-matrix"
      className={`mt-16 md:mt-24 border-t pt-14 md:pt-20 ${dividerColor}`}
    >
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p
            className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "STACK LENGKAP" : "FULL TECHNICAL STACK"}
          </p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            {lang === "id" ? "Keahlian per Kategori" : "Skills by Discipline"}
          </h2>
        </div>

        <p
          className={`max-w-[46ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
        >
          {lang === "id"
            ? `${skillsData.length} kompetensi teknis, metodologi pengujian, dan kepemimpinan lintas ${groups.length} kategori.`
            : `${skillsData.length} technical skills, testing workflows, and leadership practices across ${groups.length} groups.`}
        </p>
      </div>

      <div className="space-y-12">
        {groups.map(({ category, items }) => (
          <section
            key={category.id}
            data-testid={`skill-group-${category.id}`}
            className="space-y-5"
          >
            <div
              className={`flex items-baseline justify-between gap-4 border-b pb-3 ${dividerColor}`}
            >
              <h3 className="text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                {category.label[lang]}
              </h3>
              <span
                className={`font-mono text-xs tabular-nums ${tokens.textMuted}`}
              >
                {items.length}
              </span>
            </div>

            <ul
              role="list"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {items.map((skill) => (
                <li
                  key={skill.id}
                  data-testid={`skill-item-${skill.id}`}
                  className={`flex flex-col gap-2.5 rounded-2xl border p-5 ${cardSurface}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-semibold leading-snug tracking-[-0.01em]">
                      {skill.name}
                    </h4>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${badgeSurface}`}
                    >
                      {skill.levelBadge[lang]}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${tokens.textMuted}`}>
                    {skill.description[lang]}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

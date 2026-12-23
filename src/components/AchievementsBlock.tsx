"use client";

import { ArrowUpRight } from "lucide-react";
import { TactileKeycapScene } from "@/components/TactileKeycapScene";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { AchievementItem } from "@/types/cv";

interface AchievementsBlockProps {
  items: AchievementItem[];
}

export function AchievementsBlock({ items }: AchievementsBlockProps) {
  const { lang, theme } = usePreferences();

  if (items.length === 0) {
    return null;
  }

  const tokens = themeTokens[theme];
  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const divideLine =
    theme === "dark" ? "divide-[#262825]" : "divide-[#DFDDD5]";

  return (
    <div
      data-testid="achievements-block"
      className={`mt-16 md:mt-24 border-t pt-14 md:pt-20 ${dividerColor}`}
    >
      <div className="mb-10 flex items-start justify-between gap-4 sm:items-end">
        <div className="space-y-3 min-w-0">
          <p
            className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "04 / PENCAPAIAN" : "04 / ACHIEVEMENTS"}
          </p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            {lang === "id" ? "Pencapaian & Penghargaan" : "Achievements"}
          </h2>
        </div>

        <TactileKeycapScene
          keys={["L"]}
          variant="section"
          baseRotation={[0.28, -0.26, -0.03]}
          testId="achievements-keycap-scene"
          className="h-20 w-20 sm:h-24 sm:w-24 shrink-0"
          ariaLabel={
            lang === "id"
              ? "Keycap 3D huruf L untuk bagian Pencapaian"
              : "Interactive 3D keycap L for Achievements section"
          }
        />
      </div>

      <ol className={`divide-y border-y ${divideLine} ${dividerColor}`}>
        {items.map((item) => (
          <li
            key={item.id}
            data-testid={`achievement-row-${item.id}`}
            className="grid grid-cols-1 gap-4 py-7 sm:py-8 lg:grid-cols-12 lg:gap-8"
          >
            <div className="space-y-1.5 lg:col-span-4 min-w-0">
              <p
                className={`font-mono text-xs font-medium tabular-nums ${tokens.secondaryText}`}
              >
                {item.year}
              </p>
              <p className="text-sm font-medium leading-snug break-words">
                {item.issuer}
              </p>
            </div>

            <div className="space-y-3 lg:col-span-8 min-w-0">
              <h3 className="text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                {item.title[lang]}
              </h3>
              <p
                className={`max-w-[65ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
              >
                {item.summary[lang]}
              </p>
              {item.credentialUrl && (
                <a
                  href={item.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex min-h-[36px] items-center gap-1 font-mono text-xs font-medium transition-colors hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${tokens.secondaryText}`}
                >
                  <span>
                    {lang === "id" ? "Lihat kredensial" : "View credential"}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

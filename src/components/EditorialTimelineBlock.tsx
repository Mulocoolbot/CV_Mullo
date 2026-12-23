"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { AchievementsBlock } from "@/components/AchievementsBlock";
import {
  TactileKeycapScene,
  type KeycapLegendKey,
} from "@/components/TactileKeycapScene";
import {
  achievementsData,
  timelineCategories,
  timelineData,
} from "@/data/experience";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { AchievementItem, TimelineCategory } from "@/types/cv";

interface EditorialTimelineBlockProps {
  variant?: "home" | "full";
  achievements?: AchievementItem[];
}

export function EditorialTimelineBlock({
  variant = "home",
  achievements = achievementsData,
}: EditorialTimelineBlockProps) {
  const { lang, theme } = usePreferences();
  const tokens = themeTokens[theme];
  const isFull = variant === "full";
  const hasAchievements = achievements.length > 0;
  const experienceKeys: KeycapLegendKey[] = hasAchievements
    ? ["L"]
    : ["L", "L"];
  const [activeTab, setActiveTab] = useState<TimelineCategory>("all");

  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const divideLine =
    theme === "dark" ? "divide-[#262825]" : "divide-[#DFDDD5]";

  const displayedItems = useMemo(() => {
    if (!isFull) {
      return timelineData.slice(0, 3);
    }
    if (activeTab === "all") {
      return timelineData;
    }
    return timelineData.filter((item) => item.category === activeTab);
  }, [activeTab, isFull]);

  const getCount = (category: TimelineCategory) => {
    if (category === "all") {
      return timelineData.length;
    }
    return timelineData.filter((item) => item.category === category).length;
  };

  return (
    <div
      id="timeline"
      data-testid="timeline-block"
      data-variant={variant}
      className={`scroll-mt-24 ${
        isFull ? "border-t pt-14 md:pt-20" : "mt-16 md:mt-24 border-t pt-14 md:pt-20"
      } ${dividerColor}`}
    >
      <div className="mb-10 space-y-6">
        <div className="flex items-start justify-between gap-4 sm:items-end">
          <div className="space-y-3 min-w-0">
            <p
              className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
            >
              {lang === "id" ? "03 / PENGALAMAN" : "03 / EXPERIENCE"}
            </p>
            {isFull ? (
              <h1 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
                {lang === "id"
                  ? "Pengalaman & Pendidikan"
                  : "Experience & Education"}
              </h1>
            ) : (
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
                {lang === "id"
                  ? "Pengalaman & Pendidikan"
                  : "Experience & Education"}
              </h2>
            )}
          </div>

          <TactileKeycapScene
            keys={experienceKeys}
            variant="section"
            baseRotation={[0.26, -0.28, 0.03]}
            testId="experience-keycap-scene"
            className={
              hasAchievements
                ? "h-20 w-20 sm:h-24 sm:w-24 shrink-0"
                : "h-20 w-36 sm:h-24 sm:w-44 shrink-0"
            }
            ariaLabel={
              hasAchievements
                ? lang === "id"
                  ? "Keycap 3D huruf L untuk bagian Pengalaman"
                  : "Interactive 3D keycap L for Experience section"
                : lang === "id"
                  ? "Keycap 3D huruf L dan L untuk bagian Pengalaman"
                  : "Interactive 3D keycaps L L for Experience section"
            }
          />
        </div>

        {isFull ? (
          <div
            role="group"
            aria-label={
              lang === "id"
                ? "Filter kategori lini masa"
                : "Timeline category filter"
            }
            className="flex flex-wrap items-center gap-2"
          >
            {timelineCategories.map((cat) => {
              const isActive = activeTab === cat.id;
              const count = getCount(cat.id);

              return (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`timeline-tab-${cat.id}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveTab(cat.id)}
                  className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isActive
                      ? "bg-[#121311] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#10110F]"
                      : `border ${dividerColor} ${tokens.textMuted} hover:border-[#121311]/40 dark:hover:border-[#F4F3EF]/40`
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
        ) : (
          <p
            className={`max-w-[52ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
          >
            {lang === "id"
              ? `Menampilkan ${displayedItems.length} riwayat terbaru dari total ${timelineData.length} catatan karier & pendidikan.`
              : `Showing the ${displayedItems.length} most recent entries out of ${timelineData.length} career & education milestones.`}
          </p>
        )}
      </div>

      {displayedItems.length === 0 ? (
        <div
          className={`flex flex-col items-start gap-4 border-y py-12 ${dividerColor}`}
        >
          <p className={`text-sm ${tokens.textMuted}`}>
            {lang === "id"
              ? "Tidak ada catatan pada kategori ini."
              : "No entries found for this category."}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center rounded-full border border-[#2563EB] px-4 text-xs font-medium text-[#2563EB] transition-all duration-150 ease-out hover:bg-[#2563EB] hover:text-white active:scale-[0.98] dark:text-[#60A5FA]"
          >
            {lang === "id" ? "Tampilkan semua" : "Show all"}
          </button>
        </div>
      ) : (
        <ol className={`divide-y border-y ${divideLine} ${dividerColor}`}>
          {displayedItems.map((item) => (
            <li
              key={item.id}
              data-testid={`timeline-card-${item.id}`}
              className="grid grid-cols-1 gap-4 py-7 sm:py-8 lg:grid-cols-12 lg:gap-8"
            >
              <div className="space-y-1.5 lg:col-span-4 min-w-0">
                <p
                  className={`font-mono text-xs font-medium tabular-nums ${tokens.secondaryText}`}
                >
                  {item.period[lang]}
                </p>
                <p className="text-sm font-medium leading-snug break-words">
                  {item.organization}
                </p>
                <p className={`text-xs ${tokens.textMuted}`}>
                  {`${item.categoryLabel[lang]} · ${item.location}`}
                </p>
              </div>

              <div className="space-y-3 lg:col-span-8 min-w-0">
                <h3 className="text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                  {item.roleOrDegree[lang]}
                </h3>

                <p
                  className={`max-w-[65ch] text-[15px] leading-relaxed ${tokens.textMuted}`}
                >
                  {item.summary[lang]}
                </p>

                <ul className="space-y-1.5 pt-1">
                  {item.highlights[lang].map((highlight, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-2 h-1 w-1 shrink-0 rounded-full ${
                          theme === "dark" ? "bg-[#60A5FA]" : "bg-[#2563EB]"
                        }`}
                      />
                      <span className="max-w-[65ch]">{highlight}</span>
                    </li>
                  ))}
                </ul>

                <p
                  className={`pt-1 font-mono text-[11px] leading-relaxed ${tokens.textMuted}`}
                >
                  {item.tags.join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {!isFull && (
        <div className="mt-10 flex justify-start">
          <Link
            href="/experience"
            data-testid="link-full-experience"
            className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-150 ease-out hover:border-[#2563EB] hover:text-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${dividerColor}`}
          >
            <span>
              {lang === "id"
                ? "Lihat pengalaman & lini masa lengkap"
                : "Full experience & timeline"}
            </span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      )}

      {isFull && hasAchievements && <AchievementsBlock items={achievements} />}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { timelineCategories, timelineData } from "@/data/experience";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { TimelineCategory } from "@/types/cv";

export function EditorialTimelineBlock() {
  const { lang, theme } = usePreferences();
  const tokens = themeTokens[theme];
  const [activeTab, setActiveTab] = useState<TimelineCategory>("all");

  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const divideLine =
    theme === "dark" ? "divide-[#262825]" : "divide-[#DFDDD5]";

  const filteredItems = useMemo(() => {
    if (activeTab === "all") {
      return timelineData;
    }
    return timelineData.filter((item) => item.category === activeTab);
  }, [activeTab]);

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
      className={`scroll-mt-24 mt-16 md:mt-24 border-t pt-14 md:pt-20 ${dividerColor}`}
    >
      <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p
            className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "03 / PENGALAMAN" : "03 / EXPERIENCE"}
          </p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
            {lang === "id"
              ? "Pengalaman & Pendidikan"
              : "Experience & Education"}
          </h2>
        </div>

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
      </div>

      {filteredItems.length === 0 ? (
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
          {filteredItems.map((item) => (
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
    </div>
  );
}

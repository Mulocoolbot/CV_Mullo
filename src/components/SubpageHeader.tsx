"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import type { LocalizedText } from "@/types/cv";

interface SubpageHeaderProps {
  currentLabel: LocalizedText;
}

export function SubpageHeader({ currentLabel }: SubpageHeaderProps) {
  const { lang, theme } = usePreferences();
  const tokens = themeTokens[theme];

  return (
    <div className="pt-24 md:pt-28 pb-6 w-full max-w-7xl mx-auto px-5 sm:px-8">
      <nav
        aria-label="Breadcrumb"
        className={`flex flex-wrap items-center gap-2.5 font-mono text-xs ${tokens.textMuted}`}
      >
        <Link
          href="/"
          data-testid="breadcrumb-home"
          className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA]"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>{lang === "id" ? "Beranda" : "Home"}</span>
        </Link>
        <span aria-hidden="true" className="opacity-50">
          /
        </span>
        <span
          aria-current="page"
          className={`font-medium ${tokens.textPrimary}`}
        >
          {currentLabel[lang]}
        </span>
      </nav>
    </div>
  );
}

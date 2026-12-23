"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import { useScrollLock } from "@/components/SmoothScrollProvider";
import { projectsData } from "@/data/projects";
import { contactConfig } from "@/data/services";
import type { Language } from "@/types/cv";

export interface NavMenuItem {
  id: string;
  index: string;
  testId: string;
  href: string;
  isAnchor: boolean;
  label: string;
  subLabel: Record<Language, string>;
}

export const NAV_MENU_ITEMS: NavMenuItem[] = [
  {
    id: "work",
    index: "01",
    testId: "nav-link-work",
    href: "/work",
    isAnchor: false,
    label: "Work",
    subLabel: {
      id: `${projectsData.length} proyek terpilih`,
      en: `${projectsData.length} shipped projects`,
    },
  },
  {
    id: "capabilities",
    index: "02",
    testId: "nav-link-capabilities",
    href: "/capabilities",
    isAnchor: false,
    label: "Capabilities",
    subLabel: {
      id: "Lima hal yang saya bangun",
      en: "Five things I build",
    },
  },
  {
    id: "experience",
    index: "03",
    testId: "nav-link-experience",
    href: "/experience",
    isAnchor: false,
    label: "Experience",
    subLabel: {
      id: "Pengalaman & pendidikan",
      en: "Background & timeline",
    },
  },
  {
    id: "contact",
    index: "04",
    testId: "nav-link-contact",
    href: "#contact",
    isAnchor: true,
    label: "Contact",
    subLabel: {
      id: "Terbuka untuk kolaborasi",
      en: "Open for roles & collaboration",
    },
  },
];

interface NavbarMenuOverlayProps {
  lang: Language;
  activeSection: string;
  onNavigate: (item: NavMenuItem) => void;
  onOpenCv: () => void;
}

export function NavbarMenuOverlay({
  lang,
  activeSection,
  onNavigate,
  onOpenCv,
}: NavbarMenuOverlayProps) {
  const shouldReduceMotion = useReducedMotion();
  useScrollLock(true);

  const overlayContent = (
    <motion.div
      id="editorial-menu-overlay"
      data-testid="menu-overlay"
      data-open="true"
      data-lenis-prevent
      initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-[60] pointer-events-auto flex flex-col justify-between overflow-y-auto bg-[#F4F3EF] px-5 pt-24 pb-8 text-[#121311] dark:bg-[#10110F] dark:text-[#F4F3EF] sm:px-8 print:hidden"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-12">
        <nav
          aria-label={lang === "id" ? "Navigasi utama" : "Primary navigation"}
          className="divide-y divide-[#DFDDD5] border-y border-[#DFDDD5] dark:divide-[#262825] dark:border-[#262825]"
        >
          {NAV_MENU_ITEMS.map((item, idx) => {
            const isActive = activeSection === item.id;
            const linkClassName = `group flex flex-col gap-2 py-6 transition-colors duration-150 hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:py-7 dark:hover:text-[#60A5FA] ${
              isActive ? "text-[#2563EB] dark:text-[#60A5FA]" : ""
            }`;
            const content = (
              <>
                <div className="flex items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-xs tabular-nums text-[#5C5E58] dark:text-[#9A9C95]">
                    {item.index}
                  </span>
                  <span className="text-3xl font-semibold tracking-[-0.03em] sm:text-5xl md:text-6xl">
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 pl-8 sm:justify-end sm:pl-0">
                  <span className="text-sm text-[#5C5E58] transition-colors group-hover:text-[#121311] dark:text-[#9A9C95] dark:group-hover:text-[#F4F3EF]">
                    {item.subLabel[lang]}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] ${
                      isActive
                        ? "text-[#2563EB] dark:text-[#60A5FA]"
                        : "text-[#5C5E58] dark:text-[#9A9C95]"
                    }`}
                  />
                </div>
              </>
            );

            return (
              <motion.div
                key={item.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: shouldReduceMotion ? 0 : idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {item.isAnchor ? (
                  <a
                    href={item.href}
                    data-testid={item.testId}
                    data-active={isActive ? "true" : "false"}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(item);
                    }}
                    className={linkClassName}
                  >
                    {content}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    data-testid={item.testId}
                    data-active={isActive ? "true" : "false"}
                    onClick={() => onNavigate(item)}
                    className={linkClassName}
                  >
                    {content}
                  </Link>
                )}
              </motion.div>
            );
          })}
        </nav>

        <footer className="flex flex-col gap-4 border-t border-[#DFDDD5] pt-6 text-xs text-[#5C5E58] dark:border-[#262825] dark:text-[#9A9C95] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-mono uppercase tracking-wider">
              Bandar Lampung · WIB
            </span>
            <a
              href={`mailto:${contactConfig.email}`}
              className="font-mono text-[#121311] transition-colors hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:text-[#F4F3EF] dark:hover:text-[#60A5FA]"
            >
              {contactConfig.email}
            </a>
          </div>

          <button
            type="button"
            data-testid="btn-overlay-cv"
            onClick={onOpenCv}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-[#DFDDD5] px-4 py-2 font-mono text-xs font-medium text-[#121311] transition-all duration-150 ease-out hover:border-[#121311] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:min-h-[36px] dark:border-[#262825] dark:text-[#F4F3EF] dark:hover:border-[#F4F3EF]"
          >
            <FileText aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{lang === "id" ? "Buka CV ATS" : "Open ATS CV"}</span>
          </button>
        </footer>
      </div>
    </motion.div>
  );

  if (typeof document !== "undefined") {
    return createPortal(overlayContent, document.body);
  }

  return overlayContent;
}

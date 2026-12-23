"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { AtsResumeModal } from "@/components/AtsResumeModal";
import {
  NavbarMenuOverlay,
  type NavMenuItem,
} from "@/components/NavbarMenuOverlay";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { usePreferences } from "@/hooks/usePreferences";

const TRACKED_SECTION_IDS = ["contact", "timeline", "experience", "projects"];

const HOME_SECTION_TO_NAV_ID: Record<string, string> = {
  projects: "work",
  experience: "capabilities",
  timeline: "experience",
  contact: "contact",
};

function getRouteNavId(normalizedPath: string): string | null {
  if (normalizedPath === "/work") return "work";
  if (normalizedPath === "/capabilities") return "capabilities";
  if (normalizedPath === "/experience") return "experience";
  return null;
}

export function TopNavbar() {
  const { lang, theme, toggleLanguage, toggleTheme } = usePreferences();
  const { scrollTo } = useSmoothScroll();
  const rawPathname = usePathname() ?? "/";
  const normalizedPath =
    rawPathname !== "/" ? rawPathname.replace(/\/+$/, "") : "/";

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navScrollRafRef = useRef<number | null>(null);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [isCvOpen, setIsCvOpen] = useState<boolean>(false);

  const isMenuOpen = menuOpenPath !== null && menuOpenPath === normalizedPath;
  const activeNavId =
    getRouteNavId(normalizedPath) ??
    HOME_SECTION_TO_NAV_ID[activeSection] ??
    "hero";

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 12);

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? (y / maxScroll) * 100 : 0;
      setScrollProgress(Math.min(100, Math.max(0, ratio)));

      let currentSection = "hero";
      for (const sectionId of TRACKED_SECTION_IDS) {
        const element = document.getElementById(sectionId);
        if (element && element.getBoundingClientRect().top <= 180) {
          currentSection = sectionId;
          break;
        }
      }
      setActiveSection(currentSection);
    };

    if (window.scrollY > 0) {
      handleScroll();
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [normalizedPath]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpenPath(null);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    return () => {
      if (navScrollRafRef.current !== null) {
        window.cancelAnimationFrame(navScrollRafRef.current);
      }
    };
  }, []);

  const scheduleScrollTo = (target: string) => {
    if (navScrollRafRef.current !== null) {
      window.cancelAnimationFrame(navScrollRafRef.current);
    }
    navScrollRafRef.current = window.requestAnimationFrame(() => {
      navScrollRafRef.current = null;
      scrollTo(target);
    });
  };

  const handleNavigate = (item: NavMenuItem) => {
    setMenuOpenPath(null);
    if (item.isAnchor) {
      scheduleScrollTo(item.href);
    }
  };

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    setMenuOpenPath(null);
    if (normalizedPath === "/") {
      event.preventDefault();
      setActiveSection("hero");
      scheduleScrollTo("#");
    }
  };

  const handleOpenCvFromOverlay = () => {
    setMenuOpenPath(null);
    setIsCvOpen(true);
  };

  const barSurface =
    isScrolled || isMenuOpen
      ? "bg-[#F4F3EF]/85 dark:bg-[#10110F]/85 backdrop-blur-md border-b border-[#DFDDD5] dark:border-[#262825]"
      : "bg-transparent border-b border-transparent";

  return (
    <>
      <header
        data-testid="top-navbar"
        className={`fixed inset-x-0 top-0 z-[70] w-full transition-colors duration-200 print:hidden ${barSurface}`}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              title="Mulocoolbot"
              aria-label="Mulocoolbot"
              data-testid="brand-logo-link"
              onClick={handleBrandClick}
              className="text-base font-semibold tracking-[-0.03em] text-[#121311] transition-opacity duration-150 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:text-[#F4F3EF]"
            >
              mullo.
            </Link>

            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-[#DFDDD5] dark:bg-[#262825] sm:inline-block"
            />

            <span className="hidden items-center gap-2 font-mono text-[11px] text-[#5C5E58] dark:text-[#9A9C95] sm:inline-flex">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
              />
              <span>Available · WIB</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              data-testid="btn-lang-toggle"
              onClick={toggleLanguage}
              aria-label={
                lang === "id"
                  ? "Ganti bahasa ke Inggris"
                  : "Switch language to Indonesian"
              }
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#DFDDD5] bg-[#FFFFFF]/70 px-3 font-mono text-[11px] transition-all duration-150 ease-out hover:border-[#121311]/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-[#262825] dark:bg-[#161816]/70 dark:hover:border-[#F4F3EF]/40"
            >
              <span
                className={
                  lang === "id"
                    ? "font-semibold text-[#121311] dark:text-[#F4F3EF]"
                    : "text-[#5C5E58] dark:text-[#9A9C95]"
                }
              >
                ID
              </span>
              <span
                aria-hidden="true"
                className="text-[#5C5E58]/60 dark:text-[#9A9C95]/60"
              >
                /
              </span>
              <span
                className={
                  lang === "en"
                    ? "font-semibold text-[#121311] dark:text-[#F4F3EF]"
                    : "text-[#5C5E58] dark:text-[#9A9C95]"
                }
              >
                EN
              </span>
            </button>

            <button
              type="button"
              data-testid="btn-theme-toggle"
              data-theme-state={theme}
              onClick={toggleTheme}
              aria-label={
                lang === "id" ? "Ganti tema tampilan" : "Toggle color theme"
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#DFDDD5] bg-[#FFFFFF]/70 px-3 font-mono text-[11px] text-[#121311] transition-all duration-150 ease-out hover:border-[#121311]/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-[#262825] dark:bg-[#161816]/70 dark:text-[#F4F3EF] dark:hover:border-[#F4F3EF]/40"
            >
              <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                <Sun
                  data-testid="icon-sun"
                  aria-hidden="true"
                  className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
                    theme === "light"
                      ? "scale-100 rotate-0 opacity-100"
                      : "scale-0 rotate-90 opacity-0"
                  }`}
                />
                <Moon
                  data-testid="icon-moon"
                  aria-hidden="true"
                  className={`absolute h-3.5 w-3.5 transition-all duration-200 ${
                    theme === "dark"
                      ? "scale-100 rotate-0 opacity-100"
                      : "scale-0 -rotate-90 opacity-0"
                  }`}
                />
              </span>
              <span className="hidden md:inline">
                {theme === "dark" ? "Dark" : "Light"}
              </span>
            </button>

            <button
              type="button"
              data-testid="btn-nav-cv"
              onClick={() => setIsCvOpen(true)}
              className="inline-flex min-h-[36px] items-center rounded-full border border-[#DFDDD5] bg-[#FFFFFF]/70 px-3 font-mono text-[11px] font-medium text-[#121311] transition-all duration-150 ease-out hover:border-[#121311]/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:border-[#262825] dark:bg-[#161816]/70 dark:text-[#F4F3EF] dark:hover:border-[#F4F3EF]/40"
            >
              CV
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              data-testid="btn-menu-toggle"
              aria-expanded={isMenuOpen}
              aria-controls="editorial-menu-overlay"
              aria-label={
                isMenuOpen
                  ? lang === "id"
                    ? "Tutup menu"
                    : "Close menu"
                  : lang === "id"
                    ? "Buka menu"
                    : "Open menu"
              }
              onClick={() =>
                setMenuOpenPath((prev) =>
                  prev === normalizedPath ? null : normalizedPath
                )
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#121311] px-3.5 font-mono text-[11px] font-medium text-[#F4F3EF] transition-all duration-150 ease-out hover:opacity-85 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:bg-[#F4F3EF] dark:text-[#10110F]"
            >
              <span>{isMenuOpen ? "Close" : "Menu"}</span>
              {isMenuOpen ? (
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <Menu aria-hidden="true" className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"
        >
          <div
            data-testid="navbar-scroll-progress"
            style={{ width: `${scrollProgress}%` }}
            className="h-full bg-[#121311] transition-all duration-150 dark:bg-[#F4F3EF]"
          />
        </div>
      </header>

      {isMenuOpen && (
        <NavbarMenuOverlay
          lang={lang}
          activeSection={activeNavId}
          onNavigate={handleNavigate}
          onOpenCv={handleOpenCvFromOverlay}
        />
      )}

      <AtsResumeModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
    </>
  );
}

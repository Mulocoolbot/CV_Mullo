"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, FileText } from "lucide-react";
import { AtsResumeModal } from "@/components/AtsResumeModal";
import { TactileKeycapScene } from "@/components/TactileKeycapScene";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { profileData } from "@/data/profile";
import { usePreferences } from "@/hooks/usePreferences";
import { getAssetPath } from "@/utils/assetPath";

export function HeroSection() {
  const { lang } = usePreferences();
  const { scrollTo } = useSmoothScroll();
  const shouldReduceMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [showCvNotice, setShowCvNotice] = useState(false);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % profileData.roles.length);
    }, 2800);

    return () => window.clearInterval(intervalId);
  }, []);

  const handleExploreProjects = () => {
    scrollTo("#projects");
  };

  const handleDownloadCv = () => {
    if (!profileData.cvPdfUrl) {
      setShowCvNotice(true);
      return;
    }
    window.open(profileData.cvPdfUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="hero-section"
      data-testid="hero-section"
      className="pt-24 md:pt-28 pb-12 md:pb-16 w-full max-w-7xl mx-auto px-5 sm:px-8 overflow-x-clip"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        <div className="lg:col-span-7 min-w-0 flex flex-col gap-7">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {profileData.available && (
              <div
                data-testid="status-badge"
                className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#DFDDD5] bg-[#FFFFFF]/80 px-3 py-1 font-mono text-[11px] font-medium text-[#121311] dark:border-[#262825] dark:bg-[#161816]/80 dark:text-[#F4F3EF]"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span className="break-words">{profileData.statusLabel[lang]}</span>
              </div>
            )}

            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-[#DFDDD5] dark:bg-[#262825] sm:inline-block"
            />

            <span className="font-mono text-[11px] text-[#5C5E58] dark:text-[#9A9C95]">
              Bandar Lampung · WIB
            </span>
          </div>

          <div className="space-y-5 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0">
              {!imageError ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={getAssetPath(profileData.avatarUrl)}
                  alt={profileData.name}
                  data-testid="profile-avatar-img"
                  onError={() => setImageError(true)}
                  className="h-11 w-11 shrink-0 rounded-full border border-[#DFDDD5] object-cover dark:border-[#262825]"
                />
              ) : (
                <div
                  data-testid="profile-avatar-fallback"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DFDDD5] bg-[#EAE8E1] font-mono text-xs font-semibold text-[#121311] dark:border-[#262825] dark:bg-[#1E211E] dark:text-[#F4F3EF]"
                >
                  AMS
                </div>
              )}

              <motion.p
                key={profileData.roles[roleIndex]}
                data-testid="active-role"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs font-medium tracking-wide text-[#2563EB] dark:text-[#60A5FA] sm:text-[13px]"
              >
                {profileData.roles[roleIndex]}
              </motion.p>
            </div>

            <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-[#121311] text-balance sm:text-5xl lg:text-[3.5rem] dark:text-[#F4F3EF]">
              {profileData.name}
            </h1>

            <p className="max-w-[54ch] text-lg font-medium leading-snug tracking-[-0.015em] text-[#121311]/90 sm:text-xl dark:text-[#F4F3EF]/90">
              {profileData.headline[lang]}
            </p>

            <p className="max-w-[60ch] text-[15px] leading-relaxed text-[#5C5E58] sm:text-base dark:text-[#9A9C95]">
              {profileData.bio[lang][0]}
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <button
              type="button"
              data-testid="btn-explore-projects"
              onClick={handleExploreProjects}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white transition-all duration-150 ease-out hover:bg-[#1D4ED8] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 sm:w-auto dark:focus-visible:ring-offset-[#10110F]"
            >
              <span>{lang === "id" ? "Lihat Karya" : "See My Work"}</span>
              <ArrowDownRight aria-hidden="true" className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-testid="btn-download-cv"
              onClick={handleDownloadCv}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#DFDDD5] bg-[#FFFFFF]/70 px-6 py-2.5 text-sm font-medium text-[#121311] transition-all duration-150 ease-out hover:border-[#121311]/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 sm:w-auto dark:border-[#262825] dark:bg-[#161816]/70 dark:text-[#F4F3EF] dark:hover:border-[#F4F3EF]/40 dark:focus-visible:ring-offset-[#10110F]"
            >
              <FileText aria-hidden="true" className="h-4 w-4" />
              <span>{lang === "id" ? "Lihat / Unduh CV" : "View / Download CV"}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 flex flex-col items-center justify-center gap-3">
          <TactileKeycapScene
            keys={["M", "U", "L", "L", "O."]}
            variant="hero"
            baseRotation={[0.28, -0.22, 0]}
            enableKeyboardShortcut
            testId="hero-keycap-scene"
            className="h-[290px] w-full sm:h-[350px] lg:h-[390px]"
            ariaLabel={
              lang === "id"
                ? "Klaster keycap mekanikal 3D M U L L O. Klik tombol atau ketik M U L L O."
                : "Interactive 3D mechanical keycap cluster labeled M U L L O. Click keys or type M U L L O."
            }
          />
          <p
            data-testid="keycap-hint"
            className="font-mono text-[11px] tracking-wide text-[#5C5E58] dark:text-[#9A9C95]"
          >
            {lang === "id"
              ? "Klik tombol atau ketik M U L L O"
              : "Click keys or type M U L L O"}
          </p>
        </div>
      </div>

      <div className="mt-12 md:mt-16 border-t border-[#DFDDD5] pt-6 dark:border-[#262825]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[#5C5E58] dark:text-[#9A9C95]">
            {lang === "id" ? "Teknologi Utama" : "Core Stack"}
          </span>

          <div className="group relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div className="flex w-max items-center animate-hero-marquee group-hover:[animation-play-state:paused]">
              <ul role="list" className="flex shrink-0 items-center gap-8 pr-8">
                {profileData.coreStack.map((tech) => (
                  <li
                    key={tech}
                    className="whitespace-nowrap font-mono text-xs font-medium text-[#5C5E58] transition-colors hover:text-[#121311] dark:text-[#9A9C95] dark:hover:text-[#F4F3EF]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
              <ul
                aria-hidden="true"
                className="flex shrink-0 items-center gap-8 pr-8"
              >
                {profileData.coreStack.map((tech) => (
                  <li
                    key={`dup-${tech}`}
                    className="whitespace-nowrap font-mono text-xs font-medium text-[#5C5E58] dark:text-[#9A9C95]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <AtsResumeModal
        isOpen={showCvNotice}
        onClose={() => setShowCvNotice(false)}
      />
    </section>
  );
}

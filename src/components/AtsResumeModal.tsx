"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { useScrollLock } from "@/components/SmoothScrollProvider";
import {
  achievementsData,
  skillCategories,
  skillsData,
  timelineData,
} from "@/data/experience";
import { profileData } from "@/data/profile";
import { projectsData } from "@/data/projects";
import { contactConfig } from "@/data/services";
import { accentPalette, usePreferences } from "@/hooks/usePreferences";
import { getAssetPath } from "@/utils/assetPath";

interface AtsResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/+$/, "");
}

export function AtsResumeModal({ isOpen, onClose }: AtsResumeModalProps) {
  const { lang, theme, accent } = usePreferences();
  const currentAccent = accentPalette[accent];
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handlePrintCv = () => {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  };

  const educationItems = timelineData.filter(
    (item) => item.category === "education"
  );
  const experienceItems = timelineData.filter(
    (item) => item.category !== "education"
  );
  const groupedSkills = skillCategories
    .filter((cat) => cat.id !== "all")
    .map((cat) => ({
      id: cat.id,
      label: cat.label[lang],
      items: skillsData
        .filter((skill) => skill.category === cat.id)
        .map((skill) => skill.name),
    }))
    .filter((group) => group.items.length > 0);

  const contactItems = [
    profileData.location,
    contactConfig.whatsappRaw,
    contactConfig.email,
    formatDisplayUrl(contactConfig.githubUrl),
    formatDisplayUrl(contactConfig.instagramUrl),
  ];

  const modalContent = (
    <div
      data-testid="ats-resume-modal"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === "id" ? "Pratinjau CV ATS-Friendly" : "ATS-Friendly CV Preview"
      }
      className="fixed inset-0 z-[80] flex flex-col items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm sm:p-6 print:static print:overflow-visible print:bg-white print:p-0"
    >
      <div
        className={`w-full max-w-4xl space-y-4 rounded-3xl border p-4 shadow-2xl sm:p-6 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none ${
          theme === "dark"
            ? "border-zinc-800 bg-zinc-900 text-zinc-100"
            : "border-zinc-200 bg-zinc-100 text-zinc-900"
        }`}
      >
        <div
          data-testid="cv-pending-banner"
          role="status"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border ${currentAccent.border} px-4 py-3 text-xs leading-relaxed sm:text-sm print:hidden`}
        >
          <p className="max-w-xl font-medium">
            {lang === "id"
              ? "Dokumen CV PDF (ATS) siap dicetak atau disimpan sebagai PDF melalui tombol Cetak di samping."
              : "The ATS-Friendly CV is ready to print or save as PDF using the Print button."}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="btn-print-ats-cv"
              onClick={handlePrintCv}
              className={`inline-flex items-center gap-2 rounded-xl ${currentAccent.bg} px-4 py-2 text-xs font-bold text-white transition-all duration-150 ease-out hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2`}
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              <span>
                {lang === "id" ? "Cetak / Simpan PDF" : "Print / Save as PDF"}
              </span>
            </button>

            <button
              type="button"
              data-testid="btn-close-ats-cv"
              aria-label={lang === "id" ? "Tutup pratinjau CV" : "Close CV preview"}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-500/30 px-3.5 py-2 text-xs font-semibold transition-all duration-150 ease-out hover:bg-zinc-500/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              <X aria-hidden="true" className="h-4 w-4" />
              <span>{lang === "id" ? "Tutup" : "Close"}</span>
            </button>
          </div>
        </div>

        <article
          id="ats-resume-sheet"
          data-testid="ats-resume-sheet"
          className="space-y-6 rounded-2xl border border-zinc-300 bg-white p-6 text-black shadow-sm sm:p-10 print:w-full print:max-w-none print:rounded-none print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none"
        >
          <header className="flex items-start justify-between gap-4 border-b-2 border-zinc-900 pb-4 print:break-inside-avoid">
            <div className="min-w-0 flex-1 space-y-2">
              <h1 className="text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                {profileData.name}
              </h1>
              <p
                data-testid="ats-resume-roles"
                className="text-sm font-semibold text-zinc-700"
              >
                {profileData.roles.join(" | ")}
              </p>
              <div
                data-testid="ats-resume-contact"
                className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-relaxed text-zinc-700"
              >
                {contactItems.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getAssetPath(profileData.avatarUrl)}
              alt={profileData.name}
              data-testid="ats-resume-avatar"
              className="h-20 w-20 shrink-0 rounded-xl border border-zinc-300 object-cover object-top sm:h-24 sm:w-24 print:h-20 print:w-20"
            />
          </header>

          <section className="space-y-2 print:break-inside-avoid">
            <h2 className="border-b border-zinc-300 pb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
              {lang === "id" ? "Ringkasan Profesional" : "Professional Summary"}
            </h2>
            <div className="space-y-1.5 text-xs leading-relaxed text-zinc-800">
              {profileData.bio[lang].map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section
            data-testid="ats-resume-education"
            className="space-y-2 print:break-inside-avoid"
          >
            <h2 className="border-b border-zinc-300 pb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
              {lang === "id" ? "Pendidikan" : "Education"}
            </h2>
            <div className="space-y-2">
              {educationItems.map((item) => (
                <div key={item.id} className="space-y-0.5 print:break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <p className="font-bold text-zinc-900">
                      {item.organization}
                    </p>
                    <p className="font-medium text-zinc-600 tabular-nums">
                      {`${item.location} · ${item.period[lang]}`}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-zinc-800">
                    {item.roleOrDegree[lang]}
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-700">
                    {item.summary[lang]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-zinc-300 pb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
              {lang === "id"
                ? "Pengalaman Kerja & Kepemimpinan Organisasi"
                : "Work & Organizational Experience"}
            </h2>
            <div className="space-y-3">
              {experienceItems.map((item) => (
                <div key={item.id} className="space-y-1 print:break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <p className="font-bold text-zinc-900">
                      {`${item.roleOrDegree[lang]}, ${item.organization}`}
                    </p>
                    <p className="font-medium text-zinc-600">
                      {item.period[lang]}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-700">
                    {item.summary[lang]}
                  </p>
                  <ul className="list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-zinc-800">
                    {item.highlights[lang].map((highlight, idx) => (
                      <li key={idx}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="border-b border-zinc-300 pb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
              {lang === "id"
                ? "Proyek Rekayasa Pilihan"
                : "Selected Engineering Projects"}
            </h2>
            <div className="space-y-2.5">
              {projectsData.map((project) => (
                <div
                  key={project.id}
                  className="space-y-0.5 print:break-inside-avoid"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <p className="font-bold text-zinc-900">
                      {project.localizedTitle
                        ? project.localizedTitle[lang]
                        : project.title}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-600">
                      {project.techStack.join(", ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px]">
                    <p className="font-semibold text-zinc-700">
                      {project.role[lang]}
                    </p>
                    {project.liveDemoUrl && (
                      <p className="font-mono text-zinc-600">
                        {`Live Demo: ${formatDisplayUrl(project.liveDemoUrl)}`}
                      </p>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-800">
                    {project.shortSummary[lang]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {achievementsData.length > 0 && (
            <section
              data-testid="ats-resume-achievements"
              className="space-y-3 print:break-inside-avoid"
            >
              <h2 className="border-b border-zinc-300 pb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
                {lang === "id" ? "Pencapaian" : "Achievements"}
              </h2>
              <div className="space-y-2.5">
                {achievementsData.map((item) => (
                  <div
                    key={item.id}
                    className="space-y-0.5 print:break-inside-avoid"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <p className="font-bold text-zinc-900">
                        {item.title[lang]}
                      </p>
                      <p className="font-medium text-zinc-600 tabular-nums">
                        {`${item.issuer} · ${item.year}`}
                      </p>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-800">
                      {item.summary[lang]}
                    </p>
                    {item.credentialUrl && (
                      <p className="font-mono text-[11px] text-zinc-600">
                        {formatDisplayUrl(item.credentialUrl)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section
            data-testid="ats-resume-skills"
            className="space-y-2 print:break-inside-avoid"
          >
            <h2 className="border-b border-zinc-300 pb-1 text-xs font-bold uppercase tracking-wider text-zinc-900">
              {lang === "id"
                ? "Keahlian Teknis & Soft Skills"
                : "Technical & Soft Skills"}
            </h2>
            <div className="space-y-1 text-xs leading-relaxed text-zinc-800">
              {groupedSkills.map((group) => (
                <p key={group.id}>
                  <span className="font-bold text-zinc-900">
                    {`${group.label}: `}
                  </span>
                  {group.items.join(", ")}
                </p>
              ))}
              <p>
                <span className="font-bold text-zinc-900">Soft Skills: </span>
                {profileData.softSkills.join(", ")}
              </p>
            </div>
          </section>
        </article>
      </div>
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}

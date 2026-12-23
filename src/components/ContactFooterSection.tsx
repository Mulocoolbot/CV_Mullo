"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, MessageCircle } from "lucide-react";
import { ContactInquiryForm } from "@/components/ContactInquiryForm";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { TactileKeycapScene } from "@/components/TactileKeycapScene";
import {
  buildDirectWhatsAppUrl,
  contactConfig,
  openToOpportunities,
} from "@/data/services";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";

export function ContactFooterSection() {
  const { lang, theme } = usePreferences();
  const { scrollTo } = useSmoothScroll();
  const tokens = themeTokens[theme];
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";

  const directWhatsAppHref = buildDirectWhatsAppUrl(
    lang === "id"
      ? "Halo Ahmad, saya melihat portofoliomu dan ingin berdiskusi."
      : "Hi Ahmad, I checked your portfolio and would like to connect."
  );

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contactConfig.email);
      }
      setCopied(true);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleContactKeyPress = () => {
    const nameInput = document.getElementById("client-name-input");
    if (nameInput instanceof HTMLInputElement) {
      nameInput.focus();
    }
  };

  return (
    <footer
      id="contact"
      data-testid="contact-footer-section"
      className={`scroll-mt-24 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-16 md:pt-24 pb-10 overflow-x-clip border-t ${dividerColor}`}
    >
      <div className="grid grid-cols-1 gap-8 pb-14 md:pb-16 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-8 min-w-0">
          <p
            className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "04 / KONTAK" : "04 / CONTACT"}
          </p>

          <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
            {lang === "id" ? "Mari berdiskusi" : "Let's talk"}
          </h2>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <a
              href={`mailto:${contactConfig.email}`}
              data-testid="contact-email-link"
              className="break-all text-xl font-medium tracking-[-0.02em] underline decoration-[#DFDDD5] decoration-1 underline-offset-8 transition-colors duration-150 hover:text-[#2563EB] hover:decoration-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:text-3xl dark:decoration-[#262825] dark:hover:text-[#60A5FA] dark:hover:decoration-[#60A5FA]"
            >
              {contactConfig.email}
            </a>

            <button
              type="button"
              data-testid="btn-copy-email"
              data-copied={copied ? "true" : "false"}
              onClick={handleCopyEmail}
              className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full border px-4 font-mono text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                copied
                  ? "border-emerald-600/50 text-emerald-700 dark:border-emerald-400/50 dark:text-emerald-400"
                  : `${dividerColor} ${tokens.textMuted} hover:border-[#2563EB] hover:text-[#121311] dark:hover:text-[#F4F3EF]`
              }`}
            >
              {copied ? (
                <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Copy aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>
                {copied
                  ? lang === "id"
                    ? "Tersalin!"
                    : "Copied!"
                  : lang === "id"
                    ? "Salin email"
                    : "Copy email"}
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center lg:col-span-4 lg:justify-end">
          <TactileKeycapScene
            keys={["O."]}
            variant="section"
            baseRotation={[0.26, -0.24, 0]}
            onKeyPress={handleContactKeyPress}
            testId="contact-keycap-scene"
            className="h-28 w-28 sm:h-40 sm:w-40"
            ariaLabel={
              lang === "id"
                ? "Keycap 3D huruf O titik. Klik untuk memfokuskan form kontak."
                : "Interactive 3D keycap O dot. Click to focus the contact name input."
            }
          />
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-12 border-t py-12 md:py-16 lg:grid-cols-12 ${dividerColor}`}
      >
        <div className="flex flex-col justify-between gap-10 lg:col-span-5">
          <div className="space-y-4">
            <h3
              className={`font-mono text-xs uppercase tracking-[0.14em] ${tokens.textMuted}`}
            >
              {lang === "id" ? "Terbuka untuk" : "I'm open to"}
            </h3>

            <ul data-testid="open-to-list" className="space-y-2.5">
              {openToOpportunities.map((item) => (
                <li
                  key={item.en}
                  className="text-base font-medium tracking-[-0.01em] sm:text-lg"
                >
                  {item[lang]}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <a
              href={directWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="contact-whatsapp-link"
              className={`inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-150 ease-out hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${dividerColor}`}
            >
              <MessageCircle
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 ${tokens.secondaryText}`}
              />
              <span>WhatsApp · {contactConfig.whatsappRaw}</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </a>

            <div className="flex flex-wrap items-center gap-6">
              <a
                href={contactConfig.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-github-link"
                className={`group inline-flex min-h-[40px] items-center gap-1 font-mono text-xs transition-colors hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${tokens.textMuted}`}
              >
                <span>GitHub ({contactConfig.githubHandle})</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>

              <a
                href={contactConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-instagram-link"
                className={`group inline-flex min-h-[40px] items-center gap-1 font-mono text-xs transition-colors hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${tokens.textMuted}`}
              >
                <span>Instagram ({contactConfig.instagramHandle})</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactInquiryForm />
        </div>
      </div>

      <div
        className={`flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between ${dividerColor}`}
      >
        <p className={`font-mono text-xs tabular-nums ${tokens.textMuted}`}>
          © 2026 Ahmad Mulia Saputra · Bandar Lampung, WIB
        </p>

        <button
          type="button"
          data-testid="btn-back-to-top"
          onClick={() => scrollTo("#")}
          className={`inline-flex min-h-[44px] sm:min-h-[36px] w-fit items-center gap-1.5 font-mono text-xs font-medium transition-all duration-150 ease-out hover:text-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] dark:hover:text-[#60A5FA] ${tokens.textMuted}`}
        >
          <span>{lang === "id" ? "Kembali ke atas" : "Back to top"}</span>
          <ArrowUp aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>
    </footer>
  );
}

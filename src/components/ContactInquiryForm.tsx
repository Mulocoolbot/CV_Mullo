"use client";

import { useState } from "react";
import { ExternalLink, Mail, MessageCircle } from "lucide-react";
import { buildWhatsAppApiUrl } from "@/data/services";
import { themeTokens, usePreferences } from "@/hooks/usePreferences";
import {
  buildGmailDirectComposeUrl,
  dispatchGmailInquiry,
} from "@/utils/gmailService";

type InquiryType = "freelance" | "recruitment";

export function ContactInquiryForm() {
  const { lang, theme } = usePreferences();
  const tokens = themeTokens[theme];

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<InquiryType>("freelance");
  const [projectNotes, setProjectNotes] = useState("");
  const [emailStatus, setEmailStatus] = useState<{
    state: "idle" | "sending" | "sent" | "error";
    message: string;
  }>({ state: "idle", message: "" });

  const dividerColor =
    theme === "dark" ? "border-[#262825]" : "border-[#DFDDD5]";
  const inputClass =
    theme === "dark"
      ? "border-[#262825] bg-transparent text-[#F4F3EF] placeholder:text-[#9A9C95]/60 focus:border-[#60A5FA]"
      : "border-[#DFDDD5] bg-transparent text-[#121311] placeholder:text-[#5C5E58]/60 focus:border-[#2563EB]";

  const topicLabel =
    inquiryType === "recruitment"
      ? lang === "id"
        ? "Posisi Part-Time / Rekrutmen"
        : "Part-Time / Recruitment"
      : lang === "id"
        ? "Kolaborasi & Proyek"
        : "Project Collaboration";

  const whatsappHref = buildWhatsAppApiUrl({
    clientName,
    serviceTitle: topicLabel,
    projectNotes,
    lang,
  });

  const gmailDirectHref = buildGmailDirectComposeUrl({
    clientName,
    clientEmail,
    inquiryType,
    serviceTitle: topicLabel,
    projectNotes,
    lang,
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailStatus({
      state: "sending",
      message:
        lang === "id"
          ? "Mengirim pesan ke Gmail..."
          : "Sending message to Gmail...",
    });

    const result = await dispatchGmailInquiry({
      clientName,
      clientEmail,
      inquiryType,
      serviceTitle: topicLabel,
      projectNotes,
      lang,
    });

    setEmailStatus({
      state: result.ok ? "sent" : "error",
      message: result.message,
    });

    if (result.mode === "gmail-compose") {
      window.open(gmailDirectHref, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <form
      id="contact-brief-form"
      data-testid="contact-brief-form"
      onSubmit={handleSubmit}
      className="space-y-6"
      noValidate
    >
      <div className="space-y-2">
        <span
          className={`block font-mono text-[11px] uppercase tracking-[0.12em] ${tokens.textMuted}`}
        >
          {lang === "id" ? "Topik" : "Topic"}
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="btn-inquiry-freelance"
            aria-pressed={inquiryType === "freelance"}
            onClick={() => setInquiryType("freelance")}
            className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center rounded-full px-4 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              inquiryType === "freelance"
                ? "bg-[#121311] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#10110F]"
                : `border ${dividerColor} ${tokens.textMuted} hover:border-[#121311]/40 dark:hover:border-[#F4F3EF]/40`
            }`}
          >
            {lang === "id" ? "Freelance / Proyek" : "Freelance / Project"}
          </button>

          <button
            type="button"
            data-testid="btn-inquiry-recruitment"
            aria-pressed={inquiryType === "recruitment"}
            onClick={() => setInquiryType("recruitment")}
            className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center rounded-full px-4 text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              inquiryType === "recruitment"
                ? "bg-[#121311] text-[#F4F3EF] dark:bg-[#F4F3EF] dark:text-[#10110F]"
                : `border ${dividerColor} ${tokens.textMuted} hover:border-[#121311]/40 dark:hover:border-[#F4F3EF]/40`
            }`}
          >
            {lang === "id" ? "Rekrutmen / Part-Time" : "Recruitment / Part-Time"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="client-name-input"
            className={`block font-mono text-[11px] uppercase tracking-[0.12em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "Nama / Perusahaan" : "Name / Company"}
          </label>
          <input
            id="client-name-input"
            type="text"
            data-testid="input-client-name"
            value={clientName}
            onChange={(event) => setClientName(event.target.value)}
            placeholder={lang === "id" ? "Nama Anda" : "Your name"}
            className={`w-full border-b py-2.5 text-[15px] outline-none transition-colors duration-150 ${inputClass}`}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="client-email-input"
            className={`block font-mono text-[11px] uppercase tracking-[0.12em] ${tokens.textMuted}`}
          >
            {lang === "id" ? "Email Anda" : "Your Email"}
          </label>
          <input
            id="client-email-input"
            type="email"
            data-testid="input-client-email"
            value={clientEmail}
            onChange={(event) => setClientEmail(event.target.value)}
            placeholder={
              lang === "id" ? "nama@perusahaan.com" : "you@company.com"
            }
            className={`w-full border-b py-2.5 text-[15px] outline-none transition-colors duration-150 ${inputClass}`}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="project-notes-input"
          className={`block font-mono text-[11px] uppercase tracking-[0.12em] ${tokens.textMuted}`}
        >
          {lang === "id" ? "Pesan" : "Message"}
        </label>
        <textarea
          id="project-notes-input"
          rows={3}
          data-testid="input-project-notes"
          value={projectNotes}
          onChange={(event) => setProjectNotes(event.target.value)}
          placeholder={
            lang === "id"
              ? "Ceritakan singkat proyek, jadwal, atau peran yang Anda tawarkan."
              : "Share a brief note on scope, timeline, or the role you have in mind."
          }
          className={`w-full resize-none border-b py-2.5 text-[15px] leading-relaxed outline-none transition-colors duration-150 ${inputClass}`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          data-testid="btn-send-gmail-api"
          disabled={emailStatus.state === "sending"}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white transition-all duration-150 ease-out hover:bg-[#1D4ED8] active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#10110F]"
        >
          <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {emailStatus.state === "sending"
              ? lang === "id"
                ? "Mengirim..."
                : "Sending..."
              : lang === "id"
                ? "Kirim pesan"
                : "Send message"}
          </span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="btn-send-whatsapp"
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-150 ease-out hover:border-[#2563EB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${dividerColor} ${tokens.textPrimary}`}
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>WhatsApp</span>
        </a>

        <a
          href={gmailDirectHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="btn-send-email"
          className={`inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-mono transition-colors hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${tokens.textMuted}`}
        >
          <span>{lang === "id" ? "Buka Gmail" : "Open Gmail"}</span>
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>

      {emailStatus.state !== "idle" && (
        <p
          data-testid="email-dispatch-status"
          role={emailStatus.state === "error" ? "alert" : "status"}
          className={`border-l-2 pl-3 text-sm leading-relaxed ${
            emailStatus.state === "error"
              ? "border-[#D94E2A] text-[#D94E2A]"
              : "border-[#2563EB] text-[#2563EB] dark:border-[#60A5FA] dark:text-[#60A5FA]"
          }`}
        >
          {emailStatus.message}
        </p>
      )}
    </form>
  );
}

import type { ContactConfig, Language, LocalizedText } from "@/types/cv";

export const contactConfig: ContactConfig = {
  email: "ahmadmuliasaputra1@gmail.com",
  whatsappRaw: "082280113212",
  whatsappApiNumber: "6282280113212",
  instagramUrl: "https://www.instagram.com/mullo._s/",
  instagramHandle: "@mullo._s",
  githubUrl: "https://github.com/Mulocoolbot",
  githubHandle: "@Mulocoolbot",
};

export const openToOpportunities: LocalizedText[] = [
  {
    id: "Peran Engineering Part-Time",
    en: "Part-time Engineering Roles",
  },
  {
    id: "Proyek Freelance & Kontrak",
    en: "Freelance & Contract Projects",
  },
  {
    id: "Kolaborasi Produk & Web 3D",
    en: "Product & 3D Web Collaboration",
  },
  {
    id: "Konsultasi Teknis",
    en: "Technical Consulting",
  },
];

export function buildDirectWhatsAppUrl(message: string): string {
  return `https://wa.me/${contactConfig.whatsappApiNumber}?text=${encodeURIComponent(
    message.trim()
  )}`;
}

export function buildWhatsAppApiUrl({
  clientName,
  serviceTitle,
  projectNotes,
  lang,
}: {
  clientName: string;
  serviceTitle?: string;
  projectNotes: string;
  lang: Language;
}): string {
  const safeName =
    clientName.trim() || (lang === "id" ? "Calon Mitra" : "Partner");
  const safeService =
    serviceTitle?.trim() ||
    (lang === "id" ? "Kolaborasi & Diskusi" : "Collaboration & Inquiry");
  const safeNotes =
    projectNotes.trim() ||
    (lang === "id"
      ? "Ingin berdiskusi mengenai ruang lingkup proyek atau peluang kolaborasi."
      : "Would like to discuss project scope or collaboration opportunities.");

  const message =
    lang === "id"
      ? `Halo Ahmad Mulia Saputra,\n\nPerkenalkan saya ${safeName}.\nTopik: ${safeService}.\n\nDetail pesan:\n${safeNotes}\n\nTerima kasih.`
      : `Hello Ahmad Mulia Saputra,\n\nMy name is ${safeName}.\nTopic: ${safeService}.\n\nMessage details:\n${safeNotes}\n\nThank you.`;

  return buildDirectWhatsAppUrl(message);
}

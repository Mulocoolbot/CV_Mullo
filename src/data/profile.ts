import type { ProfileData } from "@/types/cv";

export const profileData: ProfileData = {
  name: "Ahmad Mulia Saputra",
  handle: "Mulocoolbot",
  avatarUrl: "/images/profile-mullo.jpg",
  cvPdfUrl: null,
  location: "Bandar Lampung, Indonesia",
  available: true,
  workTypes: ["Part-time", "Freelance"],
  statusLabel: {
    id: "Tersedia untuk Part-time & Freelance",
    en: "Open for Part-time & Freelance",
  },
  roles: [
    "Full Stack Developer",
    "Mobile Apps Developer",
    "3D Web & Interactive Engineer",
  ],
  headline: {
    id: "Pengembang perangkat lunak berfokus pada aplikasi mobile multiplatform, web interaktif 3D/WebGL, dan sistem web terintegrasi AI.",
    en: "Software developer focused on multiplatform mobile apps, interactive 3D/WebGL web experiences, and AI-integrated web systems.",
  },
  bio: {
    id: [
      "Berfokus membangun aplikasi mobile offline-first lintas platform (Android & iOS) serta ekosistem web modern dan 3D WebGL real-time yang cepat dan andal.",
      "Berpengalaman menyelesaikan proyek produksi — mulai dari verifikasi berita AI berbasis bukti, simulasi fisika balap 3D, museum arsitektur 3D — hingga magang pengembangan SuperApp pemerintahan.",
      "Terbiasa memimpin divisi di organisasi kemahasiswaan, berkoordinasi lintas tim, serta aktif meriset AI lokal berbasis WASM dan pipeline grafis 3D.",
    ],
    en: [
      "Focused on building offline-first cross-platform mobile apps (Android & iOS) alongside fast, reliable modern web and real-time 3D WebGL ecosystems.",
      "Experienced delivering production software across evidence-backed AI news verification, real-time 3D physics simulation, an interactive 3D architectural museum, and a government SuperApp backend internship.",
      "Grounded in student organization leadership and cross-team communication, with active R&D in browser-local WASM AI and 3D graphics pipelines.",
    ],
  },
  coreStack: [
    "TypeScript",
    "React & Next.js",
    "Kotlin Multiplatform",
    "Three.js / WebGL",
    "Tailwind CSS",
    "PostgreSQL & Drizzle",
    "Laravel & PHP",
    "RESTful API",
  ],
  exploringStack: [
    "Local WASM AI & Neural TTS",
    "Blender PBR & 3D Pipeline",
    "AI Systems & Data Engineering",
  ],
  softSkills: ["Leadership", "Public Speaking", "Team Collaboration"],
};

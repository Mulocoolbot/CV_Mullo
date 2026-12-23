import type { LocalizedText, ProjectCategory, ProjectItem } from "@/types/cv";

export const projectCategories: { id: ProjectCategory; label: LocalizedText }[] = [
  {
    id: "all",
    label: { id: "Semua Proyek", en: "All Projects" },
  },
  {
    id: "mobile",
    label: { id: "Mobile Apps", en: "Mobile Apps" },
  },
  {
    id: "web",
    label: { id: "Web & 3D", en: "Web & 3D" },
  },
  {
    id: "ai-data",
    label: { id: "AI & Data", en: "AI & Data" },
  },
];

export const projectsData: ProjectItem[] = [
  {
    id: "mfit-gym-tracker",
    title: "MFit",
    category: "mobile",
    categoryLabel: {
      id: "Aplikasi Mobile Multiplatform (Android & iOS)",
      en: "Multiplatform Mobile App (Android & iOS)",
    },
    role: {
      id: "Full Stack Mobile Developer",
      en: "Full Stack Mobile Developer",
    },
    releaseStatus: {
      id: "Rilis Publik v2.1.1 (2026)",
      en: "Public Release v2.1.1 (2026)",
    },
    isPublicRelease: true,
    shortSummary: {
      id: "Aplikasi pelacak latihan gym offline-first untuk Android & iOS berbasis Kotlin Multiplatform.",
      en: "Offline-first gym workout tracker for Android & iOS built with Kotlin Multiplatform.",
    },
    caseStudyProblem: {
      id: "Pencatatan latihan beban membutuhkan aplikasi cepat bebas iklan yang bekerja sepenuhnya luring di area gym pada Android maupun iOS, sekaligus mampu mengukur progres kekuatan dan konsistensi jadwal mingguan secara akurat.",
      en: "Strength training requires a fast, ad-free logger that operates reliably offline across Android and iOS while quantifying strength progression and weekly split adherence accurately.",
    },
    technicalSolution: {
      id: "Merancang arsitektur Kotlin Multiplatform (KMP) dan Compose Multiplatform (Material 3) yang menyatukan Room KMP (SQLite), DataStore Preferences, serta pipeline reaktif Coroutines/StateFlow di Android dan iOS, dipadukan dengan integrasi native Foreground Service, Audio Ducking, Live Status, dan iOS Live Activities (Dynamic Island).",
      en: "Architected a shared Kotlin Multiplatform (KMP) and Compose Multiplatform (Material 3) codebase unifying Room KMP (SQLite), DataStore Preferences, and reactive Coroutines/StateFlow pipelines across Android and iOS, paired with native Android Foreground Service, Audio Ducking, Live Status, and iOS Live Activities (Dynamic Island).",
    },
    keyFeatures: {
      id: [
        "Schedule-Aware Streak Tracking: Mengevaluasi konsistensi latihan terhadap jadwal split 7 hari; hari istirahat terjadwal dilewati otomatis dan streak hanya direset setelah melewatkan dua hari latihan beruntun.",
        "Analitik e1RM Epley & 2D Muscle Heatmap: Menghitung estimasi 1-Rep Max per set dengan rumus Epley beserta persentase progres dan memetakan beban otot depan-belakang melalui Compose Canvas.",
        "Rest Timer, Audio Ducking & Live Activity: Hitung mundur latar belakang (60d warmup, 120d normal, 180d final) yang mengecilkan volume musik sementara saat alarm berbunyi, terhubung ke Android Live Status dan iOS Dynamic Island.",
        "Multi-Provider Account Linking: Menautkan akun Google dan Email OTP ke satu UID persisten di DataStore Preferences sehingga histori Room tetap utuh baik luring maupun dengan opsi Firebase.",
        "Tutorial Interaktif 10 Langkah: Memandu akun baru satu kali melalui spotlight walkthrough (1/10–10/10) mulai dari Streak, jadwal mingguan, pencatatan set, hingga grafik statistik.",
        "Backup & Restore JSON Luring: Ekspor dan impor seluruh basis data lokal terversi melalui Android Storage Access Framework serta iOS Share Sheet / Files.",
      ],
      en: [
        "Schedule-Aware Streak Tracking: Evaluates workout consistency against the user's 7-day weekly split, skipping scheduled rest days automatically and resetting only after two missed workout days.",
        "Epley e1RM & 2D Muscle Heatmap: Computes per-set estimated one-rep max via the Epley formula with gain/loss badges and maps muscle group volume across front-and-back Compose Canvas silhouettes.",
        "Rest Timer, Audio Ducking & Live Activity: Runs 60s/120s/180s background timers with transient audio ducking that lowers and restores music volume, surfaced on Android Live Status and iOS Dynamic Island.",
        "Multi-Provider Account Linking: Links Google and Email OTP credentials onto a single persistent UID in DataStore Preferences so local Room records stay unified with or without Firebase.",
        "10-Step Interactive Tutorial: Guides newly registered accounts once through a 1/10–10/10 spotlight walkthrough covering Streak, weekly splits, set logging, and progression analytics.",
        "Offline JSON Backup & Restore: Exports and imports the full versioned local database via Android Storage Access Framework and iOS Share Sheet / Files.",
      ],
    },
    techStack: [
      "Kotlin Multiplatform",
      "Compose Multiplatform",
      "Room KMP & DataStore",
      "Coroutines & Flow",
      "Material 3",
      "Android & iOS (Live Activity)",
      "GitHub Actions",
    ],
    downloadConfig: {
      appName: "MFit",
      apiEndpoint:
        "https://api.github.com/repos/Mulocoolbot/Gym-Tracker/releases/latest",
      cacheKey: "cv_mullo_mfit_release_v1",
      fallbackVersion: "v2.1.1",
      fallbackPublishedAt: "2026-11-29T20:21:10Z",
      fallbackAssets: [
        {
          platform: "android",
          label: { id: "Android (.apk)", en: "Android (.apk)" },
          fileName: "MFit.apk",
          downloadUrl:
            "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.1.1/MFit.apk",
          sizeBytes: 10944371,
          installNote: {
            id: "Android 8.0+ (API 26+). Izinkan instalasi dari browser/File Manager bila diminta dan aktifkan izin Notifikasi agar Rest Timer berjalan di latar belakang.",
            en: "Android 8.0+ (API 26+). Allow installation from your browser/file manager if prompted and enable Notifications for background Rest Timer alerts.",
          },
        },
        {
          platform: "ios",
          label: { id: "iOS (.ipa)", en: "iOS (.ipa)" },
          fileName: "MFit-ios-unsigned.ipa",
          downloadUrl:
            "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.1.1/MFit-ios-unsigned.ipa",
          sizeBytes: 13520808,
          installNote: {
            id: "iOS 15.0+ (Dynamic Island di iOS 16.1+). Paket unsigned — pasang via Sideloadly, AltStore, atau SideStore lalu nyalakan Developer Mode & Trust profil Apple ID.",
            en: "iOS 15.0+ (Dynamic Island on iOS 16.1+). Unsigned package — sideload via Sideloadly, AltStore, or SideStore, then enable Developer Mode & Trust your Apple ID profile.",
          },
        },
      ],
    },
    logo: "/images/projects/mfit-gym-tracker/logo.svg",
    logoBg: "dark",
    screenshots: [
      "/images/projects/mfit-gym-tracker/screen-1.png",
      "/images/projects/mfit-gym-tracker/screen-2.png",
      "/images/projects/mfit-gym-tracker/screen-3.png",
      "/images/projects/mfit-gym-tracker/screen-4.png",
      "/images/projects/mfit-gym-tracker/screen-5.png",
      "/images/projects/mfit-gym-tracker/screen-6.png",
      "/images/projects/mfit-gym-tracker/screen-7.png",
      "/images/projects/mfit-gym-tracker/screen-8.png",
    ],
    screenshotCaptions: {
      id: [
        "Animasi pembuka Compose Canvas Barbell Impact (MFIT: See the Progress)",
        "Layar masuk dan tautan akun offline-first (Google & Email OTP via Room + DataStore)",
        "Dasbor utama: strip jadwal 7 hari, streak 12 hari, kalori, dan target Push Day",
        "Jadwal program latihan mingguan (Push, Pull, Legs, dan Rest Day)",
        "Pencatat set latihan aktif (Barbell Bench Press) dan rest timer latar belakang",
        "Grafik progres kekuatan (e1RM 120.3 kg) dan rekor Epley All-Time Best",
        "Visualisasi 2D Muscle Heatmap anatomi depan-belakang dan volume set mingguan",
        "Pengaturan profil fisik, tautan akun terpadu, serta ekspor/impor JSON luring",
      ],
      en: [
        "Compose Canvas Barbell Impact opening intro (MFIT: See the Progress)",
        "Offline-first account sign-in and linking screen (Google & Email OTP via Room + DataStore)",
        "Home dashboard: 7-day schedule strip, 12-day streak, calories, and Push Day target",
        "Weekly workout split schedule (Push, Pull, Legs, and Rest Days)",
        "Active set logger (Barbell Bench Press) and background rest timer",
        "Strength progress chart (120.3 kg e1RM) and Epley all-time bests",
        "2D front-and-back anatomical muscle heatmap and weekly set volume",
        "Body metrics settings, unified account linking, and offline JSON export/import",
      ],
    },
  },
  {
    id: "hoax-news-detector",
    title: "Fact Check — Pendeteksi Berita Hoaks",
    localizedTitle: {
      id: "Fact Check — Pendeteksi Berita Hoaks",
      en: "Fact Check — News Verification Desk",
    },
    category: "ai-data",
    categoryLabel: {
      id: "Verifikasi Berita AI & Web",
      en: "AI News Verification & Web",
    },
    role: {
      id: "Full Stack Developer",
      en: "Full Stack Developer",
    },
    releaseStatus: {
      id: "Live v2.0",
      en: "Live v2.0",
    },
    isPublicRelease: true,
    shortSummary: {
      id: "Platform verifikasi berita berbasis AI (URL & tangkapan layar) dengan riset sumber otomatis, audit self-critique 2-tahap, dan desain editorial.",
      en: "AI-powered news verification desk (URL & screenshot) featuring automated source cross-checking, 2-pass self-critique auditing, and broadsheet editorial UI.",
    },
    caseStudyProblem: {
      id: "Maraknya tautan dan potongan tangkapan layar berita manipulatif yang sulit diverifikasi secara cepat, sementara pemeriksaan berbasis AI tanpa sumber langsung rentan terhadap halusinasi.",
      en: "Manipulated news links and screenshots circulate faster than manual verification, while naive AI checkers without live source retrieval remain prone to hallucination.",
    },
    technicalSolution: {
      id: "Membangun arsitektur Next.js full-stack dengan routing multi-model Groq AI (openai/gpt-oss-120b, llama-3.3-70b-versatile, dan llama-4-scout), pencarian lintas sumber dengan judul serupa melalui Tavily & Jina API yang disaring ulang lewat Jina Reranker, serta audit self-critique 2-tahap dengan guard anti-halusinasi UNVERIFIED.",
      en: "Engineered a full-stack Next.js verification pipeline with multi-model Groq AI routing (openai/gpt-oss-120b, llama-3.3-70b-versatile, and llama-4-scout), cross-source retrieval via Tavily & Jina APIs with semantic Jina Reranker scoring, and a 2-pass self-critique audit guarded by an UNVERIFIED anti-hallucination fallback.",
    },
    keyFeatures: {
      id: [
        "Multi-Model AI & 2-Pass Self-Critique: Routing model otomatis (openai/gpt-oss-120b untuk penalaran, llama-3.3-70b-versatile untuk ekstraksi cepat, dan llama-4-scout untuk analisis tangkapan layar) dengan audit mandiri tahap kedua dan guard anti-halusinasi UNVERIFIED.",
        "Pencarian & Fact-Check Terverifikasi: Integrasi Tavily Search API + domain-scoped fact-check ke portal IFCN & pemeriksa fakta Indonesia (turnbackhoax.id, cekfakta.com, cekfakta.tempo.co, snopes.com, politifact.com), dengan fallback Jina Search (s.jina.ai) & Jina Reader (r.jina.ai).",
        "Semantic Evidence Reranking: Penyaringan relevansi bukti berbasis Jina Reranker API (jina-reranker-v2-base-multilingual) dengan fallback lokal BM25/token-overlap.",
        "Desain Editorial & CI/CD: Antarmuka broadsheet terinspirasi The New York Times (base English dengan toggle EN/ID), serta pipeline GitHub Actions untuk lint, typecheck, build, HTTP smoke test, dan auto-deploy Vercel.",
      ],
      en: [
        "Multi-Model AI & 2-Pass Self-Critique: Automated model routing (openai/gpt-oss-120b for reasoning, llama-3.3-70b-versatile for fast extraction, and llama-4-scout for screenshot analysis) with second-pass self-critique auditing and an UNVERIFIED anti-hallucination guard.",
        "Verified Search & Fact-Checking: Tavily Search API integration + domain-scoped fact-checks across IFCN and Indonesian fact-checkers (turnbackhoax.id, cekfakta.com, cekfakta.tempo.co, snopes.com, politifact.com), with Jina Search (s.jina.ai) & Jina Reader (r.jina.ai) fallbacks.",
        "Semantic Evidence Reranking: Evidence relevance filtering powered by Jina Reranker API (jina-reranker-v2-base-multilingual) with a local BM25/token-overlap fallback.",
        "Editorial UI & CI/CD: Broadsheet interface inspired by The New York Times (English default with EN/ID toggle), plus a GitHub Actions pipeline for lint, typecheck, build, HTTP smoke tests, and Vercel auto-deploy.",
      ],
    },
    techStack: [
      "Next.js",
      "TypeScript",
      "Groq AI",
      "Tavily & Jina API",
      "Zod",
      "GitHub Actions",
      "Vercel",
    ],
    liveDemoUrl: "https://sistem-pendeteksi-berita-hoaks.vercel.app/",
    logo: "/images/projects/hoax-news-detector/logo.png",
    logoBg: "light",
    screenshots: [
      "/images/projects/hoax-news-detector/screen-1.png",
      "/images/projects/hoax-news-detector/screen-2.png",
      "/images/projects/hoax-news-detector/screen-3.png",
      "/images/projects/hoax-news-detector/screen-4.png",
      "/images/projects/hoax-news-detector/screen-5.png",
    ],
    screenshotCaptions: {
      id: [
        "Halaman utama broadsheet Fact Check — Verification Desk dan panel input URL Artikel",
        "Mode bahasa Indonesia (Meja Verifikasi) serta tab unggah Tangkapan Layar maks 5MB",
        "Pipeline verifikasi sumber 6-tahap secara real-time (Extracting article content & Isolating atomic claims)",
        "Kartu vonis editorial (VERIFIED, Confidence 86%, Credibility 93/100), Executive Summary, dan Fact-Check Matches",
        "Evaluasi Atomic Claims per klaim (VERIFIED 86% & UNVERIFIED 40%) beserta rujukan sumber BBC, AFP, dan Snopes",
      ],
      en: [
        "Fact Check broadsheet landing desk and Article URL verification input panel",
        "Bahasa Indonesia locale (Meja Verifikasi) with drag-and-drop Screenshot upload mode (MAX 5MB)",
        "Real-time 6-stage source verification pipeline (Extracting article content & Isolating atomic claims)",
        "Editorial verdict card (VERIFIED, 86% Confidence, 93/100 Credibility), Executive Summary, and Fact-Check Matches",
        "Per-claim Atomic Claims evaluation (VERIFIED 86% & UNVERIFIED 40%) with cited BBC, AFP, and Snopes references",
      ],
    },
  },
  {
    id: "our-story",
    title: "Our Story",
    category: "web",
    categoryLabel: {
      id: "Museum 3D Interaktif",
      en: "Interactive 3D Museum",
    },
    role: {
      id: "Full Stack & 3D Web Developer",
      en: "Full Stack & 3D Web Developer",
    },
    releaseStatus: {
      id: "Live v1.0 (2026)",
      en: "Live v1.0 (2026)",
    },
    isPublicRelease: true,
    shortSummary: {
      id: "Museum arsitektur 3D interaktif berbasis WebGL dengan pencahayaan Chiaroscuro, audio spasial, buku wishlist 3D, dan CMS kurator privat.",
      en: "Interactive WebGL 3D architectural museum featuring Chiaroscuro lighting, spatial audio, a 3D wishlist book, and a private curator CMS.",
    },
    caseStudyProblem: {
      id: "Galeri kenangan berbasis halaman web datar sulit menghadirkan rasa ruang, ritme kuratorial, serta atmosfer emosional seperti mengunjungi ruang pamer arsitektur sungguhan, namun tetap membutuhkan manajemen konten yang cepat dan aman.",
      en: "Flat web galleries struggle to convey architectural scale, curatorial pacing, and physical atmosphere while still requiring fast, secure content management.",
    },
    technicalSolution: {
      id: "Membangun aplikasi Next.js + React Three Fiber dengan pipeline aset Blender 4.5 LTS terkompresi Draco/PBR, pencahayaan Chiaroscuro dengan partikel Tyndall, koreografi kamera Lenis + GSAP, audio spasial Howler.js, serta backend kurator privat berbasis Neon PostgreSQL, Drizzle ORM, validasi Zod, dan penyimpanan media Cloudinary.",
      en: "Built a Next.js and React Three Fiber application powered by a Blender 4.5 LTS asset pipeline (Draco-compressed GLB + PBR), Chiaroscuro lighting with Tyndall light-shaft particles, Lenis + GSAP camera choreography, Howler.js spatial audio, and a private curator CMS backed by Neon PostgreSQL, Drizzle ORM, Zod, and Cloudinary.",
    },
    keyFeatures: {
      id: [
        "Pipeline Aset Blender 4.5 LTS (Draco & PBR): Geometri arsitektur, pilar, tangga, serta bingkai pamer dioptimalkan ke GLB terkompresi Draco dengan material PBR realistis agar ringan di browser.",
        "Pencahayaan Chiaroscuro & Partikel Tyndall: Kontras cahaya hangat-gelap, refleksi lantai editorial, serta partikel debu volumetrik menciptakan kedalaman ruang seperti museum fisik.",
        "Spatial Audio Crossfade & Micro-Foley: Howler.js memadukan transisi ambient antar-ruang dengan efek suara langkah dan interaksi halus yang bisa diaktifkan atau dibisukan dari HUD.",
        "Koreografi Kamera & Direktori Wing 3D: Navigasi berbasis scroll (Lenis + GSAP) membawa pengunjung melewati fasad menuju direktori sayap pamer interaktif.",
        "Buku Wishlist 3D Multi-Lembar: Modul halaman interaktif berbentuk buku fisik 3D untuk membaca dan menambahkan daftar rencana atau kenangan bersama.",
        "CMS Kurator Privat: Dasbor pengelolaan koleksi, slot pamer, dan unggahan media menggunakan Neon PostgreSQL, Drizzle ORM, serta Cloudinary.",
      ],
      en: [
        "Blender 4.5 LTS Asset Pipeline (Draco & PBR): Architectural halls, columns, stairs, and gallery frames exported as Draco-compressed GLBs with PBR materials for fast browser loading.",
        "Chiaroscuro Lighting & Tyndall Particles: Warm-dark architectural contrast, reflective gallery floors, and floating volumetric dust particles establish museum-grade depth.",
        "Spatial Audio Crossfade & Micro-Foley: Howler.js blends room-to-room ambient tracks with subtle foley cues controllable directly from the gallery HUD.",
        "Camera Choreography & 3D Wing Directory: Smooth scroll-driven motion (Lenis + GSAP) transitions visitors from the monumental entrance into an interactive wing directory.",
        "Multi-Page 3D Wishlist Book: Interactive physical-style 3D book experience for browsing and curating shared plans and notes.",
        "Private Curator CMS: Protected dashboard for managing exhibitions, gallery slots, and media uploads via Neon PostgreSQL, Drizzle ORM, and Cloudinary.",
      ],
    },
    techStack: [
      "Next.js",
      "React Three Fiber",
      "Three.js",
      "Blender LTS",
      "Neon PostgreSQL",
      "Drizzle ORM",
      "Cloudinary",
      "Howler.js",
      "GSAP",
    ],
    liveDemoUrl: "https://our-story-ten-black.vercel.app",
    logo: "/images/projects/our-story/logo.svg",
    logoBg: "dark",
    screenshots: [
      "/images/projects/our-story/screen-1.png",
      "/images/projects/our-story/screen-2.png",
      "/images/projects/our-story/screen-3.png",
    ],
    screenshotCaptions: {
      id: [
        "Fasad pintu masuk museum 3D OUR STORY dengan pencahayaan Chiaroscuro, refleksi lantai, dan tombol Sound On",
        "Pendekatan kamera menaiki tangga menuju portal utama (OUR STORY — Architectural Memory Archive)",
        "Direktori sayap museum 3D interaktif (Museum Directory — Select Wing) dengan partikel debu dan daftar slot pamer",
      ],
      en: [
        "OUR STORY 3D museum entrance facade featuring Chiaroscuro lighting, floor reflections, and Sound On HUD",
        "Scroll-driven camera approach up the lit steps toward the main portal (Architectural Memory Archive)",
        "Interactive 3D Museum Directory — Select Wing displaying volumetric dust particles and exhibition slot status",
      ],
    },
  },
  {
    id: "marble-gp",
    title: "Marble GP",
    category: "web",
    categoryLabel: {
      id: "Simulasi Balap 3D & AI",
      en: "3D Physics Racing & AI",
    },
    role: {
      id: "Full Stack & 3D Graphics Developer",
      en: "Full Stack & 3D Graphics Developer",
    },
    releaseStatus: {
      id: "Live Phase 8 (2026)",
      en: "Live Phase 8 (2026)",
    },
    isPublicRelease: true,
    shortSummary: {
      id: "Simulasi kejuaraan dunia balap kelereng 3D bergaya siaran F1/MotoGP (195 negara, 1.950 pembalap, 70 sirkuit) dengan fisika Rapier3D WASM dan komentator neural lokal.",
      en: "F1/MotoGP-styled 3D marble world championship (195 nations, 1,950 drivers, 70 circuits) powered by Rapier3D WASM physics and browser-local neural commentators.",
    },
    caseStudyProblem: {
      id: "Simulasi balap fisika berbasis browser sering mengalami penurunan FPS, sudut kamera tertutup lintasan, serta membutuhkan biaya API LLM/TTS tinggi bila ingin menghadirkan komentar siaran dinamis.",
      en: "Browser physics racing simulations often suffer from frame drops, occluded cameras, and high LLM/TTS API costs when adding live broadcast commentary.",
    },
    technicalSolution: {
      id: "Mengembangkan engine balap React 19 + TypeScript + Three.js yang memadukan simulasi fisika deterministik Rapier3D WASM dan InstancedMesh, AI Camera Director dengan 2-layer zero-occlusion sightlines, dual komentator neural lokal di browser (SmolLM2 WASM + Kokoro-82M TTS), state management Zustand, serta Firebase Hosting, Auth, dan Save Slots.",
      en: "Engineered a React 19 + TypeScript + Three.js racing broadcast uniting deterministic Rapier3D WASM physics and InstancedMesh rendering, an autonomous AI Camera Director with 2-layer zero-occlusion sightlines, in-browser dual neural commentators (SmolLM2 WASM + Kokoro-82M TTS), Zustand state management, and Firebase Hosting, Auth, and Save Slots.",
    },
    keyFeatures: {
      id: [
        "Skala Kejuaraan Dunia 70 Seri: 195 negara resmi (tekstur bendera flag-icons) dan 1.950 pembalap bertanding melalui babak grup, final regional, play-off, hingga kejuaraan dunia.",
        "Fisika Rapier3D WASM & InstancedMesh: Simulasi tabrakan, kemiringan trek downhill, dan pergerakan ratusan kelereng tetap responsif pada rendering 3D Three.js.",
        "AI Camera Director & Zero-Occlusion Sightlines: Pergantian sudut kamera siaran otomatis dengan pengecekan halangan 2 lapis agar aksi salip-menyalip selalu terlihat jelas.",
        "Dual Komentator Neural Lokal (Tanpa API Berbayar): Integrasi SmolLM2 WASM untuk naskah komentar real-time dan Kokoro-82M TTS untuk sintesis suara langsung di perangkat pengguna.",
        "Photo-Finish VAR, Podium 3D & Highlight Reel: Rekaman penentu garis finis, upacara podium 3D pasca-balap, serta putar ulang momen puncak otomatis.",
        "Firebase Hosting, Auth & 3 Save Slots: Sinkronisasi profil Google, rekor lintasan Hall of Fame, dan 3 slot penyimpanan musim kejuaraan.",
      ],
      en: [
        "70-Race World Championship Scale: 195 official nations (flag-icons textures) and 1,950 drafted drivers competing across group stages, regional finals, play-offs, and world finals.",
        "Rapier3D WASM Physics & InstancedMesh: Real-time downhill track collisions and rigid-body racing rendered efficiently through Three.js InstancedMesh.",
        "AI Camera Director & Zero-Occlusion Sightlines: Autonomous broadcast switching with 2-layer obstruction checks keeping overtakes clearly framed.",
        "Local Dual Neural Commentators (Zero API Cost): In-browser SmolLM2 WASM commentary generation paired with Kokoro-82M neural TTS synthesis.",
        "Photo-Finish VAR, 3D Podiums & Highlight Reel: Close-finish verification reviews, per-race 3D podium ceremonies, and automated highlight playback.",
        "Firebase Hosting, Auth & 3 Save Slots: Google account sync, Hall of Fame track records, and 3 persistent championship save slots.",
      ],
    },
    techStack: [
      "React 19",
      "TypeScript",
      "Vite",
      "Three.js",
      "Rapier3D WASM",
      "Zustand",
      "Firebase",
      "SmolLM2 WASM",
      "Kokoro-82M TTS",
    ],
    liveDemoUrl: "https://marble-gp-c7e83.web.app",
    logo: "/images/projects/marble-gp/logo.svg",
    logoBg: "dark",
    screenshots: [
      "/images/projects/marble-gp/screen-1.png",
      "/images/projects/marble-gp/screen-2.png",
      "/images/projects/marble-gp/screen-3.png",
    ],
    screenshotCaptions: {
      id: [
        "Layar pembuka siaran MARBLE GP dengan identitas visual bergaya motorsport dan kontrol Audio/Profil",
        "Menu utama kejuaraan: Career Mode (70 seri, 195 negara, 3 save slots), Hall of Fame, dan Country Directory",
        "Direktori 195 negara resmi terbagi dalam 4 kualifikasi regional (Africa, Americas & Oceania, Asia, Europe) beserta pencarian cepat",
      ],
      en: [
        "MARBLE GP motorsport-styled broadcast title screen with audio and profile controls",
        "Championship main menu featuring Career Mode (70 races, 195 nations, 3 save slots), Hall of Fame, and Country Directory",
        "Official 195-nation Country Directory organized across 4 regional qualifiers (Africa, Americas & Oceania, Asia, Europe) with instant search",
      ],
    },
  },
  {
    id: "3d-porto-web",
    title: "3D Interactive Web",
    category: "web",
    categoryLabel: {
      id: "Eksperimen Web 3D & Audio",
      en: "3D Web & Audio Experiment",
    },
    role: {
      id: "Full Stack Developer",
      en: "Full Stack Developer",
    },
    releaseStatus: {
      id: "Eksperimen R&D",
      en: "R&D Experiment",
    },
    isPublicRelease: false,
    shortSummary: {
      id: "Website portofolio eksperimental yang memadukan visual 3D WebGL dengan audio interaktif secara real-time.",
      en: "Experimental portfolio website combining real-time 3D WebGL visuals with interactive spatial audio feedback.",
    },
    caseStudyProblem: {
      id: "Website portofolio statis kerap terasa monoton dan kurang memberikan pengalaman eksplorasi yang imersif.",
      en: "Conventional portfolio sites often feel static and lack memorable interactive exploration.",
    },
    technicalSolution: {
      id: "Mengintegrasikan rendering objek 3D di browser bersama pemicu Web Audio API yang merespons navigasi dan interaksi pengguna.",
      en: "Integrated browser 3D rendering synchronized with Web Audio API triggers that respond smoothly to user interactions.",
    },
    keyFeatures: {
      id: [
        "Rendering adegan objek 3D interaktif langsung di peramban",
        "Efek suara spasial tersinkronisasi dengan interaksi antarmuka",
        "Transisi kamera dinamis dan kontrol navigasi berbasis node",
      ],
      en: [
        "Interactive 3D scenes rendered directly in the web browser",
        "Spatial sound effects synchronized with UI interactions",
        "Dynamic camera transitions and node-based navigation",
      ],
    },
    techStack: [
      "TypeScript",
      "JavaScript",
      "Three.js & WebGL",
      "Web Audio API",
      "HTML & CSS",
    ],
    logo: "/images/projects/3d-porto-web/logo.png",
    logoBg: "dark",
    screenshots: [
      "/images/projects/3d-porto-web/screen-1.png",
      "/images/projects/3d-porto-web/screen-2.png",
      "/images/projects/3d-porto-web/screen-3.png",
      "/images/projects/3d-porto-web/screen-4.png",
      "/images/projects/3d-porto-web/screen-5.png",
      "/images/projects/3d-porto-web/screen-6.png",
      "/images/projects/3d-porto-web/screen-7.png",
      "/images/projects/3d-porto-web/screen-8.png",
      "/images/projects/3d-porto-web/screen-9.png",
      "/images/projects/3d-porto-web/screen-10.png",
      "/images/projects/3d-porto-web/screen-11.png",
      "/images/projects/3d-porto-web/screen-12.png",
    ],
    screenshotCaptions: {
      id: [
        "Layar pembuka jaringan neural 3D interaktif (Click Anywhere to Enter)",
        "Konstelasi neural 3D WebGL dan HUD audio spasial (World of Mullo)",
        "Modal pengaturan sistem dan synthesizer audio (tema, volume, dan kecepatan node)",
        "Node 01: Kartu identitas utama (Mullo - Ahmad Mulia Saputra)",
        "Node 02: Profil Teknik Informatika dan bidang minat",
        "Node 03: Pengalaman organisasi (HMIF ITERA dan PERMIKOMNAS Wilayah XV)",
        "Node 04: Pengalaman magang Backend Developer Intern di DISKOMINFOSTA",
        "Node 05: Galeri proyek rekayasa perangkat lunak unggulan",
        "Node 06: Matriks hard skills teknis dan soft skills profesional",
        "Node 07: Riwayat pendidikan akademik (Institut Teknologi Sumatera)",
        "Node 08: Sertifikasi, kredensial teknis, dan kompetensi domain",
        "Node 09: Kanal kontak langsung dan tautan kolaborasi",
      ],
      en: [
        "Interactive 3D neural network splash screen (Click Anywhere to Enter)",
        "3D WebGL neural constellation overview and spatial audio HUD (World of Mullo)",
        "System and spatial audio synthesizer settings modal (theme, volume, node speed)",
        "Node 01: Hero identity card (Mullo - Ahmad Mulia Saputra)",
        "Node 02: Informatics Engineering profile and focus areas",
        "Node 03: Organizational leadership (HMIF ITERA and PERMIKOMNAS Region XV)",
        "Node 04: Internship experience as Backend Developer Intern at DISKOMINFOSTA",
        "Node 05: Featured software engineering projects showcase",
        "Node 06: Technical hard skills and professional soft skills matrix",
        "Node 07: Academic education history (Sumatera Institute of Technology)",
        "Node 08: Certifications, technical credentials, and domain competencies",
        "Node 09: Direct contact channels and collaboration links",
      ],
    },
  },
];

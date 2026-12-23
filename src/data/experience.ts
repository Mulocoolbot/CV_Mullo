import type {
  AchievementItem,
  CapabilityItem,
  LocalizedText,
  SkillCategory,
  SkillItem,
  TimelineCategory,
  TimelineItem,
} from "@/types/cv";

export const capabilitiesData: CapabilityItem[] = [
  {
    number: "01",
    id: "full-stack-web",
    title: {
      id: "Full-Stack Web Engineering",
      en: "Full-Stack Web Engineering",
    },
    description: {
      id: "Membangun aplikasi web dari skema database hingga antarmuka responsif dengan arsitektur tipe yang ketat, autentikasi aman, dan manajemen konten privat.",
      en: "Shipping end-to-end web applications from database schema to responsive UI with strict type safety, secure auth, and private content management.",
    },
    tags: [
      "Next.js",
      "React 19",
      "TypeScript",
      "PostgreSQL",
      "Drizzle ORM",
      "Laravel",
    ],
    seenInProjectIds: ["hoax-news-detector", "our-story"],
  },
  {
    number: "02",
    id: "interactive-3d-graphics",
    title: {
      id: "Interactive 3D & Graphics",
      en: "Interactive 3D & Graphics",
    },
    description: {
      id: "Merancang ruang dan simulasi 3D real-time di browser dengan pipeline aset Blender terkompresi Draco, fisika WASM deterministik, pencahayaan PBR, serta audio spasial.",
      en: "Engineering real-time 3D spaces and simulations in the browser with Draco-compressed Blender pipelines, deterministic WASM physics, PBR lighting, and spatial audio.",
    },
    tags: [
      "Three.js",
      "React Three Fiber",
      "Rapier3D WASM",
      "Blender LTS",
      "GLB/Draco PBR",
      "Spatial Audio",
    ],
    seenInProjectIds: ["our-story", "marble-gp", "3d-porto-web"],
  },
  {
    number: "03",
    id: "multiplatform-mobile",
    title: {
      id: "Multiplatform Mobile Apps",
      en: "Multiplatform Mobile Apps",
    },
    description: {
      id: "Mengembangkan aplikasi Android dan iOS offline-first dari satu basis kode bersama lengkap dengan persistensi lokal, timer latar belakang, serta integrasi fitur native.",
      en: "Building offline-first Android and iOS apps from a shared codebase with local persistence, background timers, and native platform integrations.",
    },
    tags: [
      "Kotlin Multiplatform",
      "Compose Multiplatform",
      "Room KMP",
      "Material 3",
      "Android & iOS",
    ],
    seenInProjectIds: ["mfit-gym-tracker"],
  },
  {
    number: "04",
    id: "practical-ai-wasm",
    title: {
      id: "Practical AI & Local WASM",
      en: "Practical AI & Local WASM",
    },
    description: {
      id: "Mengintegrasikan orkestrasi multi-model LLM, verifikasi bukti lintas sumber dengan reranking semantik, hingga inferensi bahasa dan sintesis suara lokal di browser.",
      en: "Integrating multi-model LLM routing, cross-source evidence retrieval with semantic reranking, and zero-cost local browser inference and neural TTS.",
    },
    tags: [
      "Groq Multi-Model LLM",
      "Tavily & Jina Reranker",
      "SmolLM2 WASM",
      "Kokoro-82M TTS",
      "Python",
    ],
    seenInProjectIds: ["hoax-news-detector", "marble-gp"],
  },
  {
    number: "05",
    id: "testing-cicd-architecture",
    title: {
      id: "Testing, CI/CD & Architecture",
      en: "Testing, CI/CD & Architecture",
    },
    description: {
      id: "Menjaga keandalan rilis lewat pengujian E2E dan unit otomatis, alur CI/CD terukur, serta pemisahan domain modular yang mudah dirawat lintas platform.",
      en: "Keeping releases reliable through automated E2E and unit suites, reproducible CI/CD pipelines, and clean modular architecture across platforms.",
    },
    tags: [
      "Playwright E2E",
      "Vitest",
      "GitHub Actions",
      "Firebase",
      "Vercel",
      "Clean Architecture",
    ],
    seenInProjectIds: ["marble-gp", "our-story", "mfit-gym-tracker"],
  },
];

export const skillCategories: { id: SkillCategory; label: LocalizedText }[] = [
  {
    id: "all",
    label: { id: "Semua Keahlian", en: "All Skills" },
  },
  {
    id: "frontend-mobile",
    label: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
  },
  {
    id: "backend-db",
    label: { id: "Backend & Sistem", en: "Backend & Systems" },
  },
  {
    id: "ai-data",
    label: { id: "AI & Data (R&D)", en: "AI & Data (R&D)" },
  },
  {
    id: "workflow-soft",
    label: { id: "Metode & Kepemimpinan", en: "Workflow & Leadership" },
  },
];

export const skillsData: SkillItem[] = [
  {
    id: "kotlin",
    name: "Kotlin & Kotlin Multiplatform (KMP)",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Arsitektur kode bersama Android & iOS untuk aplikasi mobile offline-first.",
      en: "Shared Android & iOS architecture for offline-first mobile apps.",
    },
  },
  {
    id: "jetpack-compose",
    name: "Compose Multiplatform & Jetpack Compose",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "UI deklaratif lintas platform berbasis Material 3 dan animasi Canvas 60FPS.",
      en: "Cross-platform declarative UI with Material 3 and 60FPS Canvas.",
    },
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Rekayasa web dan full-stack dengan keamanan tipe statis.",
      en: "Type-safe web and full-stack engineering.",
    },
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Web interaktif serta arsitektur manipulasi DOM modern.",
      en: "Interactive web and DOM architecture.",
    },
  },
  {
    id: "react-nextjs",
    name: "React & Next.js",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Ekosistem aplikasi web berbasis komponen dan rendering modern.",
      en: "Component-driven web ecosystems.",
    },
  },
  {
    id: "html-css-tailwind",
    name: "HTML5 & Tailwind CSS",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Tata letak responsif dan styling antarmuka modern.",
      en: "Responsive layout and modern UI styling.",
    },
  },
  {
    id: "threejs-webgl",
    name: "Three.js, R3F & Rapier3D WASM",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Rendering 3D interaktif, InstancedMesh, simulasi fisika real-time, dan spatial audio.",
      en: "Interactive 3D rendering, InstancedMesh, real-time physics, and spatial audio.",
    },
  },
  {
    id: "3d-asset-motion-pipeline",
    name: "3D Asset & Motion Pipeline",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Pipeline aset Blender 4.5 LTS, kompresi GLB/Draco PBR, GSAP, dan Framer Motion.",
      en: "Blender 4.5 LTS asset pipeline, GLB/Draco PBR compression, GSAP, and Framer Motion.",
    },
  },
  {
    id: "state-schema-architecture",
    name: "State & Schema Architecture",
    category: "frontend-mobile",
    categoryLabel: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Manajemen state reaktif dengan Zustand, validasi skema Zod, dan strict TypeScript.",
      en: "Reactive state management with Zustand, Zod schema validation, and strict TypeScript.",
    },
  },
  {
    id: "php-laravel",
    name: "PHP & Laravel",
    category: "backend-db",
    categoryLabel: { id: "Backend & Sistem", en: "Backend & Systems" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Pengembangan sistem informasi full-stack berbasis pola MVC.",
      en: "Full-stack MVC information systems.",
    },
  },
  {
    id: "nodejs-rest-api",
    name: "Node.js & RESTful API",
    category: "backend-db",
    categoryLabel: { id: "Backend & Sistem", en: "Backend & Systems" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Layanan backend skalabel dan integrasi antar-layanan API.",
      en: "Scalable backend services and API integration.",
    },
  },
  {
    id: "mvc-architecture",
    name: "MVC Architecture",
    category: "backend-db",
    categoryLabel: { id: "Backend & Sistem", en: "Backend & Systems" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Pola arsitektur modular untuk sistem dan SuperApps pemerintahan.",
      en: "Modular enterprise and government SuperApps architecture.",
    },
  },
  {
    id: "sql-room-db",
    name: "PostgreSQL, Drizzle ORM & Room KMP",
    category: "backend-db",
    categoryLabel: { id: "Backend & Sistem", en: "Backend & Systems" },
    levelBadge: { id: "Core Production", en: "Core Production" },
    description: {
      id: "Neon serverless Postgres, SQLite luring, Firebase, dan penyimpanan media Cloudinary.",
      en: "Neon serverless Postgres, offline SQLite, Firebase, and Cloudinary media storage.",
    },
  },
  {
    id: "python",
    name: "Python",
    category: "ai-data",
    categoryLabel: { id: "AI & Data (R&D)", en: "AI & Data (R&D)" },
    levelBadge: { id: "Active R&D", en: "Active R&D" },
    description: {
      id: "Alur pemrosesan AI, otomasi sistem, dan pengolahan data.",
      en: "AI pipelines, automation, and data processing.",
    },
  },
  {
    id: "data-engineering",
    name: "Data Engineering",
    category: "ai-data",
    categoryLabel: { id: "AI & Data (R&D)", en: "AI & Data (R&D)" },
    levelBadge: { id: "Active R&D", en: "Active R&D" },
    description: {
      id: "Verifikasi silang sumber data dan pipeline terstruktur.",
      en: "Cross-source verification and structured data pipelines.",
    },
  },
  {
    id: "browser-wasm-ai-tts",
    name: "Browser WASM AI & Neural TTS",
    category: "ai-data",
    categoryLabel: { id: "AI & Data (R&D)", en: "AI & Data (R&D)" },
    levelBadge: { id: "Active R&D", en: "Active R&D" },
    description: {
      id: "Inferensi lokal SmolLM2 WASM & sintesis suara Kokoro-82M tanpa backend AI berbayar.",
      en: "Local SmolLM2 WASM inference & Kokoro-82M neural audio without paid AI backends.",
    },
  },
  {
    id: "llm-ai-integration",
    name: "LLM & AI Integration",
    category: "ai-data",
    categoryLabel: { id: "AI & Data (R&D)", en: "AI & Data (R&D)" },
    levelBadge: { id: "Active R&D", en: "Active R&D" },
    description: {
      id: "Orkestrasi multi-model LLM (Groq AI), pencarian bukti Tavily & Jina, serta semantic reranking.",
      en: "Multi-model LLM orchestration (Groq AI), Tavily & Jina evidence retrieval, and semantic reranking.",
    },
  },
  {
    id: "agile-blackbox",
    name: "Playwright E2E, Vitest & Black Box Testing",
    category: "workflow-soft",
    categoryLabel: {
      id: "Metode & Kepemimpinan",
      en: "Workflow & Leadership",
    },
    levelBadge: { id: "Workflow", en: "Workflow" },
    description: {
      id: "Pengujian E2E lintas browser, unit test Vitest, eksekusi sprint Agile, dan black box testing.",
      en: "Cross-browser E2E tests, Vitest unit suites, Agile sprint execution, and black box verification.",
    },
  },
  {
    id: "git-github-figma",
    name: "Git, GitHub & Figma",
    category: "workflow-soft",
    categoryLabel: {
      id: "Metode & Kepemimpinan",
      en: "Workflow & Leadership",
    },
    levelBadge: { id: "Workflow", en: "Workflow" },
    description: {
      id: "Kontrol versi, penandaan rilis, dan perancangan antarmuka.",
      en: "Version control, release tagging, and UI prototyping.",
    },
  },
  {
    id: "github-actions-cicd",
    name: "GitHub Actions & CI/CD",
    category: "workflow-soft",
    categoryLabel: {
      id: "Metode & Kepemimpinan",
      en: "Workflow & Leadership",
    },
    levelBadge: { id: "Workflow", en: "Workflow" },
    description: {
      id: "Otomasi lint, typecheck, pengujian, dan deployment ke Vercel, Firebase Hosting, serta GitHub Pages.",
      en: "Automated linting, typechecking, testing, and deployment to Vercel, Firebase Hosting, and GitHub Pages.",
    },
  },
  {
    id: "leadership-concepting",
    name: "Leadership & Concepting",
    category: "workflow-soft",
    categoryLabel: {
      id: "Metode & Kepemimpinan",
      en: "Workflow & Leadership",
    },
    levelBadge: { id: "Executive Soft Skill", en: "Executive Soft Skill" },
    description: {
      id: "Memimpin divisi dan merumuskan konsep program kerja strategis.",
      en: "Leading divisions and shaping strategic program concepts.",
    },
  },
  {
    id: "public-speaking-liaison",
    name: "Public Speaking & External Liaison",
    category: "workflow-soft",
    categoryLabel: {
      id: "Metode & Kepemimpinan",
      en: "Workflow & Leadership",
    },
    levelBadge: { id: "Executive Soft Skill", en: "Executive Soft Skill" },
    description: {
      id: "Diplomasi kelembagaan dan pengelolaan relasi mitra eksternal.",
      en: "Institutional diplomacy and external stakeholder relations.",
    },
  },
];

export const timelineCategories: {
  id: TimelineCategory;
  label: LocalizedText;
}[] = [
  {
    id: "all",
    label: { id: "Semua Jejak", en: "All Milestones" },
  },
  {
    id: "work",
    label: { id: "Pengalaman Kerja", en: "Work Experience" },
  },
  {
    id: "leadership",
    label: { id: "Organisasi & Kepemimpinan", en: "Organizations & Leadership" },
  },
  {
    id: "education",
    label: { id: "Pendidikan", en: "Education" },
  },
];

export const timelineData: TimelineItem[] = [
  {
    id: "diskominfosta-bangka-tengah",
    category: "work",
    categoryLabel: {
      id: "Pengalaman Magang",
      en: "Internship Experience",
    },
    roleOrDegree: {
      id: "Backend Developer Intern",
      en: "Backend Developer Intern",
    },
    organization:
      "Dinas Komunikasi, Informasi, dan Statistika (DISKOMINFOSTA) Bangka Tengah",
    location: "Bangka Tengah, Indonesia",
    period: {
      id: "Magang 2 Bulan",
      en: "2 Months Internship",
    },
    summary: {
      id: "Merancang dan mengembangkan layanan Backend SuperApps terpadu pemerintah daerah dengan standar rekayasa perangkat lunak terstruktur.",
      en: "Designed and engineered integrated regional government SuperApps backend services using structured software practices.",
    },
    highlights: {
      id: [
        "Mengembangkan Backend SuperApps layanan terpadu berbasis arsitektur MVC.",
        "Menjalankan siklus pengiriman fitur teratur menggunakan metodologi Agile.",
        "Mempelajari alur birokrasi instansi, tata kelola sistem pemerintahan, dan koordinasi lintas bidang.",
      ],
      en: [
        "Built the integrated SuperApps backend built on MVC architecture.",
        "Delivered iterative feature milestones under Agile methodology.",
        "Navigated institutional bureaucracy workflows, government IT governance, and cross-team coordination.",
      ],
    },
    tags: [
      "Backend Development",
      "MVC Architecture",
      "SuperApps",
      "Agile Methodology",
      "GovTech Bureaucracy",
    ],
  },
  {
    id: "hmif-itera-kadiv",
    category: "leadership",
    categoryLabel: {
      id: "Kepemimpinan Organisasi",
      en: "Organizational Leadership",
    },
    roleOrDegree: {
      id: "Kepala Divisi Ekstra Kampus",
      en: "Head of External Campus Division",
    },
    organization:
      "Himpunan Mahasiswa Teknik Informatika Institut Teknologi Sumatera (HMIF ITERA)",
    location: "Lampung, Indonesia",
    period: {
      id: "Jabatan Kepemimpinan",
      en: "Leadership Tenure",
    },
    summary: {
      id: "Memimpin divisi strategis penghubung antara mitra eksternal kampus dengan HMIF ITERA sekaligus merumuskan konsep program kerja.",
      en: "Led the strategic division bridging external stakeholders with HMIF ITERA while shaping division-wide programs.",
    },
    highlights: {
      id: [
        "Mengoordinasikan tim Divisi Ekstra Kampus sebagai penghubung resmi antara pihak eksternal ITERA dan himpunan.",
        "Menjadi Lead Conceptor dalam merancang arah strategis serta kerangka seluruh kegiatan divisi.",
      ],
      en: [
        "Coordinated the External Campus Division as the diplomatic link between external partners and HMIF ITERA.",
        "Served as Lead Conceptor crafting strategic frameworks for all division activities.",
      ],
    },
    tags: [
      "Leadership",
      "Lead Conceptor",
      "External Relations",
      "Public Speaking",
      "HMIF ITERA",
    ],
  },
  {
    id: "permikomnas-wilayah-xv",
    category: "leadership",
    categoryLabel: {
      id: "Kepemimpinan Tingkat Wilayah",
      en: "Regional Student Leadership",
    },
    roleOrDegree: {
      id: "Kepala Bidang Minat dan Bakat",
      en: "Head of Interests & Talents Department",
    },
    organization:
      "Perhimpunan Mahasiswa Informatika dan Komputer Nasional (PERMIKOMNAS) Wilayah XV",
    location: "Wilayah XV, Indonesia",
    period: {
      id: "Kepengurusan Wilayah",
      en: "Regional Executive Tenure",
    },
    summary: {
      id: "Memimpin bidang tingkat wilayah untuk memetakan, menampung, dan menyalurkan minat serta bakat mahasiswa informatika lintas kampus.",
      en: "Directed the regional department dedicated to mapping and channeling informatics student talents across universities.",
    },
    highlights: {
      id: [
        "Mengelola wadah penyaluran minat dan bakat bagi mahasiswa anggota PERMIKOMNAS Wilayah XV.",
        "Merancang konsep serta mengarahkan eksekusi kegiatan pengembangan potensi di tingkat wilayah.",
      ],
      en: [
        "Managed talent-development hubs for informatics students across PERMIKOMNAS Region XV.",
        "Conceptualized and guided collaborative student programs at the regional level.",
      ],
    },
    tags: [
      "Regional Leadership",
      "Program Conceptor",
      "Talent Management",
      "PERMIKOMNAS XV",
    ],
  },
  {
    id: "hmif-itera-staff",
    category: "leadership",
    categoryLabel: {
      id: "Pengalaman Organisasi",
      en: "Organizational Experience",
    },
    roleOrDegree: {
      id: "Staf Divisi Ekstra Kampus",
      en: "External Campus Division Staff",
    },
    organization:
      "Himpunan Mahasiswa Teknik Informatika Institut Teknologi Sumatera (HMIF ITERA)",
    location: "Lampung, Indonesia",
    period: {
      id: "Periode Staf Aktif",
      en: "Active Staff Tenure",
    },
    summary: {
      id: "Berperan sebagai narahubung eksternal dan pelaksana teknis untuk program kunjungan industri serta studi banding antarkampus.",
      en: "Served as external liaison and field coordinator for industrial visits and inter-university comparative studies.",
    },
    highlights: {
      id: [
        "Menjadi Liaison Officer antara mitra eksternal kampus dengan HMIF ITERA.",
        "Mengeksekusi kegiatan Kunjungan Industri dan Studi Banding bersama himpunan kampus lain.",
      ],
      en: [
        "Acted as Liaison Officer connecting external partners with HMIF ITERA.",
        "Executed Industrial Visits and Comparative Study programs alongside partner student organizations.",
      ],
    },
    tags: [
      "External Liaison",
      "Industrial Visit",
      "Comparative Study",
      "Event Execution",
    ],
  },
  {
    id: "itera-informatics-education",
    category: "education",
    categoryLabel: {
      id: "Pendidikan Tinggi",
      en: "Higher Education",
    },
    roleOrDegree: {
      id: "S1 Teknik Informatika (Fokus RPL & Sistem Informasi)",
      en: "B.Sc. in Informatics Engineering (Software Engineering & Information Systems)",
    },
    organization: "Institut Teknologi Sumatera (ITERA)",
    location: "Lampung Selatan, Indonesia",
    period: {
      id: "2023 - Sekarang",
      en: "2023 - Present",
    },
    summary: {
      id: "Menempuh studi Teknik Informatika dengan pendalaman Rekayasa Perangkat Lunak (RPL) dan arsitektur Sistem Informasi.",
      en: "Pursuing an Informatics Engineering degree focused on Software Engineering (RPL) and Information Systems architecture.",
    },
    highlights: {
      id: [
        "Mendalami pengembangan perangkat lunak Web & Mobile serta perancangan Sistem Informasi.",
        "Menggabungkan studi akademik dengan riset mandiri Data Engineering dan AI lokal berbasis Python.",
        "Aktif memimpin divisi strategis di HMIF ITERA dan PERMIKOMNAS Wilayah XV selama masa studi.",
      ],
      en: [
        "Specializing in Web & Mobile Software Engineering and Information Systems design.",
        "Complementing coursework with independent Data Engineering and Python on-device AI R&D.",
        "Actively leading divisions in HMIF ITERA and PERMIKOMNAS Region XV alongside academic studies.",
      ],
    },
    tags: [
      "Teknik Informatika",
      "ITERA",
      "Rekayasa Perangkat Lunak",
      "Sistem Informasi",
      "2023 - Present",
    ],
  },
];

export const achievementsData: AchievementItem[] = [];

export type Language = "id" | "en";

export type ThemeMode = "dark" | "light";

export type AccentColor = "emerald" | "blue" | "violet" | "amber";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface ProfileData {
  name: string;
  handle: string;
  avatarUrl: string;
  cvPdfUrl: string | null;
  location: string;
  available: boolean;
  workTypes: string[];
  statusLabel: LocalizedText;
  roles: string[];
  headline: LocalizedText;
  bio: {
    id: string[];
    en: string[];
  };
  coreStack: string[];
  exploringStack: string[];
  softSkills: string[];
}

export type ProjectCategory = "all" | "mobile" | "web" | "ai-data";

export type ReleasePlatform = "android" | "ios";

export interface ReleaseAssetInfo {
  platform: ReleasePlatform;
  label: LocalizedText;
  fileName: string;
  downloadUrl: string;
  sizeBytes?: number;
  installNote: LocalizedText;
}

export interface ProjectDownloadConfig {
  appName: string;
  apiEndpoint: string;
  cacheKey: string;
  fallbackVersion: string;
  fallbackPublishedAt: string;
  fallbackAssets: ReleaseAssetInfo[];
}

export type ProjectLogoBg = "light" | "dark" | "adaptive";

export interface ProjectItem {
  id: string;
  title: string;
  localizedTitle?: LocalizedText;
  featured?: boolean;
  year?: string;
  category: Exclude<ProjectCategory, "all">;
  categoryLabel: LocalizedText;
  role: LocalizedText;
  releaseStatus: LocalizedText;
  isPublicRelease: boolean;
  shortSummary: LocalizedText;
  caseStudyProblem: LocalizedText;
  technicalSolution: LocalizedText;
  keyFeatures: {
    id: string[];
    en: string[];
  };
  techStack: string[];
  liveDemoUrl?: string;
  downloadConfig?: ProjectDownloadConfig;
  logo?: string;
  logoBg?: ProjectLogoBg;
  screenshots: string[];
  screenshotCaptions: {
    id: string[];
    en: string[];
  };
}

export type SkillCategory =
  | "all"
  | "frontend-mobile"
  | "backend-db"
  | "ai-data"
  | "workflow-soft";

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, "all">;
  categoryLabel: LocalizedText;
  levelBadge: LocalizedText;
  description: LocalizedText;
}

export type TimelineCategory = "all" | "work" | "leadership" | "education";

export interface TimelineItem {
  id: string;
  category: Exclude<TimelineCategory, "all">;
  categoryLabel: LocalizedText;
  roleOrDegree: LocalizedText;
  organization: string;
  location: string;
  period: LocalizedText;
  summary: LocalizedText;
  highlights: {
    id: string[];
    en: string[];
  };
  tags: string[];
}

export interface CapabilityItem {
  number: "01" | "02" | "03" | "04" | "05";
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  tags: string[];
  seenInProjectIds: string[];
}

export interface AchievementItem {
  id: string;
  title: LocalizedText;
  issuer: string;
  year: string;
  summary: LocalizedText;
  credentialUrl?: string;
}

export interface ContactConfig {
  email: string;
  whatsappRaw: string;
  whatsappApiNumber: string;
  instagramUrl: string;
  instagramHandle: string;
  githubUrl: string;
  githubHandle: string;
}

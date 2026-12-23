import fs from "fs";
import path from "path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { metadata } from "@/app/layout";
import HomePage from "@/app/page";
import {
  MeridianGlobeBackground,
  OpticalVortexSculpture,
  RubiksCubeSculpture,
  TrefoilKnotSculpture,
} from "@/components/WireframeSculptures3D";
import { profileData } from "@/data/profile";
import { projectsData } from "@/data/projects";
import { getAssetPath } from "@/utils/assetPath";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
}));

vi.mock("@react-three/fiber", () => ({
  Canvas: () => <div data-testid="r3f-canvas-mock" />,
  useFrame: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  Float: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  OrbitControls: () => null,
  RoundedBox: ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  ),
  Text: ({ children }: { children: React.ReactNode }) => (
    <span>{children}</span>
  ),
}));

describe("Profile, Experience, ATS CV & 3D Suite", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders hero identity, avatar, stacks, and switches bio/status across ID and EN", () => {
    render(<HomePage />);

    expect(screen.getByText("Ahmad Mulia Saputra")).toBeInTheDocument();
    expect(
      screen.getByText("Tersedia untuk Part-time & Freelance")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("profile-avatar-img").getAttribute("src")
    ).toContain("/images/profile-mullo.jpg");

    for (const label of [
      "TypeScript",
      "Kotlin Multiplatform",
      "Three.js / WebGL",
      "PostgreSQL & Drizzle",
      "Local WASM AI & Neural TTS",
      "Blender PBR & 3D Pipeline",
      "Leadership",
      "Public Speaking",
    ]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(screen.getByTestId("status-badge")).toHaveTextContent(
      "Open for Part-time & Freelance"
    );
    for (const paragraph of profileData.bio.en) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }
  });

  it("rotates hero role label every 2800ms", () => {
    vi.useFakeTimers();
    render(<HomePage />);

    expect(screen.getByTestId("active-role")).toHaveTextContent(
      "Full Stack Developer"
    );

    act(() => {
      vi.advanceTimersByTime(2800);
    });
    expect(screen.getByTestId("active-role")).toHaveTextContent(
      "Mobile Apps Developer"
    );

    act(() => {
      vi.advanceTimersByTime(2800);
    });
    expect(screen.getByTestId("active-role")).toHaveTextContent(
      "3D Web & Interactive Engineer"
    );
  });

  it("filters timeline milestones and skill matrix and translates roles to EN", () => {
    render(<HomePage />);

    expect(
      screen.getByTestId("timeline-card-diskominfosta-bangka-tengah")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("timeline-card-hmif-itera-kadiv")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("timeline-card-permikomnas-wilayah-xv")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("timeline-card-hmif-itera-staff")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("timeline-card-itera-informatics-education")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("timeline-tab-work"));
    const workCard = screen.getByTestId(
      "timeline-card-diskominfosta-bangka-tengah"
    );
    expect(workCard).toBeVisible();
    expect(workCard).toHaveTextContent("Backend Developer Intern");
    expect(workCard).toHaveTextContent("MVC");
    expect(workCard).toHaveTextContent("Agile");
    expect(workCard).toHaveTextContent("birokrasi");
    expect(
      screen.queryByTestId("timeline-card-hmif-itera-kadiv")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("timeline-tab-leadership"));
    expect(
      screen.getByTestId("timeline-card-hmif-itera-kadiv")
    ).toBeVisible();
    expect(
      screen.getByTestId("timeline-card-permikomnas-wilayah-xv")
    ).toBeVisible();
    expect(screen.getByTestId("timeline-card-hmif-itera-staff")).toBeVisible();
    expect(
      screen.queryByTestId("timeline-card-diskominfosta-bangka-tengah")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("timeline-tab-education"));
    const educationCard = screen.getByTestId(
      "timeline-card-itera-informatics-education"
    );
    expect(educationCard).toBeVisible();
    expect(educationCard).toHaveTextContent("Institut Teknologi Sumatera");
    expect(educationCard).toHaveTextContent("2023");
    expect(educationCard).toHaveTextContent("Sistem Informasi");

    fireEvent.click(screen.getByTestId("skill-tab-frontend-mobile"));
    expect(
      screen.getByTestId("skill-card-3d-asset-motion-pipeline")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("skill-card-state-schema-architecture")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("skill-tab-ai-data"));
    expect(screen.getByTestId("skill-card-python")).toBeInTheDocument();
    expect(
      screen.getByTestId("skill-card-data-engineering")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("skill-card-browser-wasm-ai-tts")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("skill-card-php-laravel")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("timeline-tab-all"));
    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(
      screen.getByText("Head of External Campus Division")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Head of Interests & Talents Department")
    ).toBeInTheDocument();
  });

  it("opens dynamic ATS resume modal with avatar, bilingual education, grouped skills, and 5 active projects", () => {
    render(<HomePage />);

    fireEvent.click(screen.getByTestId("btn-download-cv"));
    expect(screen.getByTestId("cv-pending-banner")).toBeInTheDocument();
    expect(screen.getByTestId("ats-resume-modal")).toBeVisible();

    expect(projectsData.map((p) => p.id)).toEqual([
      "mfit-gym-tracker",
      "hoax-news-detector",
      "our-story",
      "marble-gp",
      "3d-porto-web",
    ]);
    const sheet = screen.getByTestId("ats-resume-sheet");
    expect(sheet).toHaveAttribute("id", "ats-resume-sheet");
    expect(sheet).toHaveTextContent("ahmadmuliasaputra1@gmail.com");
    expect(sheet).toHaveTextContent("082280113212");
    expect(sheet).toHaveTextContent("Bandar Lampung, Indonesia");
    expect(sheet).toHaveTextContent("github.com/Mulocoolbot");
    expect(sheet).toHaveTextContent("instagram.com/mullo._s");

    const avatar = screen.getByTestId("ats-resume-avatar");
    expect(avatar.getAttribute("src")).toContain("/images/profile-mullo.jpg");
    expect(avatar).toHaveAttribute("alt", profileData.name);

    expect(screen.getByTestId("ats-resume-roles")).toHaveTextContent(
      "Full Stack Developer | Mobile Apps Developer | 3D Web & Interactive Engineer"
    );

    const educationId = screen.getByTestId("ats-resume-education");
    expect(educationId).toHaveTextContent(
      "S1 Teknik Informatika (Fokus RPL & Sistem Informasi)"
    );
    expect(educationId).toHaveTextContent("2023 - Sekarang");

    const skillsSection = screen.getByTestId("ats-resume-skills");
    expect(skillsSection).toHaveTextContent("Kotlin & Kotlin Multiplatform (KMP)");
    expect(skillsSection).toHaveTextContent("Three.js, R3F & Rapier3D WASM");
    expect(skillsSection).toHaveTextContent("Browser WASM AI & Neural TTS");
    for (const soft of profileData.softSkills) {
      expect(skillsSection).toHaveTextContent(soft);
    }

    const projectsHeading = Array.from(sheet.querySelectorAll("h2")).find((el) =>
      el.textContent?.includes("Proyek Rekayasa Pilihan")
    );
    const renderedProjectTitles = Array.from(
      projectsHeading?.parentElement?.querySelectorAll(
        "div.space-y-2\\.5 > div > div > p.font-bold"
      ) ?? []
    ).map((el) => el.textContent);
    expect(renderedProjectTitles).toEqual([
      "MFit",
      "Fact Check — Pendeteksi Berita Hoaks",
      "Our Story",
      "Marble GP",
      "3D Interactive Web",
    ]);
    expect(sheet).toHaveTextContent("our-story-ten-black.vercel.app");
    expect(sheet).toHaveTextContent("marble-gp-c7e83.web.app");

    fireEvent.click(screen.getByTestId("btn-close-ats-cv"));
    expect(screen.queryByTestId("ats-resume-modal")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    fireEvent.click(screen.getByTestId("btn-download-cv"));
    const educationEn = screen.getByTestId("ats-resume-education");
    expect(educationEn).toHaveTextContent(
      "B.Sc. in Informatics Engineering (Software Engineering & Information Systems)"
    );
    expect(educationEn).toHaveTextContent("2023 - Present");

    expect(screen.getByTestId("ats-resume-modal")).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("ats-resume-modal")).not.toBeInTheDocument();
  });

  it("mounts all 4 unified 3D wireframe sculptures, handles click impulse, and syncs theme", () => {
    expect(typeof MeridianGlobeBackground).toBe("function");
    expect(typeof OpticalVortexSculpture).toBe("function");
    expect(typeof TrefoilKnotSculpture).toBe("function");
    expect(typeof RubiksCubeSculpture).toBe("function");

    vi.useFakeTimers();
    render(<HomePage />);

    const globe = screen.getByTestId("neural-globe-bg");
    expect(globe).toHaveAttribute("data-globe-style", "y2k-meridian");
    expect(globe).toHaveAttribute("data-theme-mode", "light");
    expect(screen.getByTestId("y2k-globe-meridians")).toBeInTheDocument();
    expect(screen.getByTestId("sculpture-trefoil-knot")).toHaveAttribute(
      "data-loop-mode",
      "rope-flow"
    );
    expect(screen.getByTestId("sculpture-rubiks-cube")).toHaveAttribute(
      "data-slice-mode",
      "all-9-random"
    );
    expect(screen.getByTestId("sculpture-rubiks-cube")).toHaveAttribute(
      "data-loop-mode",
      "seamless-3d"
    );

    const vortexTrigger = screen.getByTestId("vortex-sculpture-trigger");
    const faceTrigger = screen.getByTestId("neural-face-trigger");
    expect(vortexTrigger).toContainElement(faceTrigger);
    const canvas = faceTrigger.querySelector('[data-testid="r3f-canvas-mock"]');
    expect(canvas).toBeInTheDocument();
    expect(canvas?.querySelectorAll("[data-testid]").length).toBe(0);

    fireEvent.click(vortexTrigger);
    expect(vortexTrigger).toHaveAttribute("data-surprised", "true");
    expect(faceTrigger).toHaveAttribute("data-surprised", "true");

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(vortexTrigger).toHaveAttribute("data-surprised", "false");
    expect(faceTrigger).toHaveAttribute("data-surprised", "false");

    expect(screen.getByTestId("card-3d-canvas")).toHaveAttribute(
      "data-theme-mode",
      "light"
    );
    fireEvent.click(screen.getByTestId("btn-theme-toggle"));
    expect(screen.getByTestId("card-3d-canvas")).toHaveAttribute(
      "data-theme-mode",
      "dark"
    );
    expect(screen.getByTestId("neural-globe-bg")).toHaveAttribute(
      "data-theme-mode",
      "dark"
    );
  });

  it("verifies metadata, active asset paths, removed orphan assets, and GitHub Pages workflow", () => {
    expect(metadata.title).toBe(
      "Ahmad Mulia Saputra | Web & Mobile Apps Developer"
    );
    expect(metadata.openGraph).toEqual(
      expect.objectContaining({
        title: "Ahmad Mulia Saputra | Web & Mobile Apps Developer",
        description:
          "Web Developer, Mobile Apps Developer & Full Stack Developer based in Bandar Lampung, Indonesia.",
        siteName: "Ahmad Mulia Saputra | Web & Mobile Apps Developer",
        type: "website",
      })
    );

    expect(getAssetPath("/images/profile-mullo.jpg", "")).toBe(
      "/images/profile-mullo.jpg"
    );
    expect(getAssetPath("/images/profile-mullo.jpg", "/CV_Mullo")).toBe(
      "/CV_Mullo/images/profile-mullo.jpg"
    );
    expect(
      getAssetPath(
        "/CV_Mullo/images/projects/mfit-gym-tracker/screen-1.png",
        "/CV_Mullo"
      )
    ).toBe("/CV_Mullo/images/projects/mfit-gym-tracker/screen-1.png");
    expect(
      getAssetPath("https://github.com/Mulocoolbot.png", "/CV_Mullo")
    ).toBe("https://github.com/Mulocoolbot.png");

    expect(fs.existsSync(path.join(process.cwd(), "public/.nojekyll"))).toBe(
      true
    );
    expect(
      fs.existsSync(path.join(process.cwd(), "public/images/profile-mullo.jpg"))
    ).toBe(true);
    expect(fs.existsSync(path.join(process.cwd(), "public/avatar.jpg"))).toBe(
      false
    );
    expect(fs.existsSync(path.join(process.cwd(), "public/projects"))).toBe(
      false
    );

    const workflow = fs.readFileSync(
      path.join(process.cwd(), ".github/workflows/deploy.yml"),
      "utf8"
    );
    expect(workflow).toContain("22");
    expect(workflow).toContain("/CV_Mullo");
    expect(workflow).toContain("actions/deploy-pages@v4");
  });
});

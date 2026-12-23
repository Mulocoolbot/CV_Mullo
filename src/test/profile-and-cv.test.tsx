import fs from "fs";
import path from "path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { metadata } from "@/app/layout";
import HomePage from "@/app/page";
import { profileData } from "@/data/profile";
import { projectsData } from "@/data/projects";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { getAssetPath } from "@/utils/assetPath";

function renderHomePage() {
  return render(
    <PreferencesProvider>
      <HomePage />
    </PreferencesProvider>
  );
}

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
}));

vi.mock("@react-three/fiber", () => ({
  Canvas: () => <div data-testid="r3f-canvas-mock" />,
  useFrame: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  ContactShadows: () => null,
  Environment: ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  ),
  Lightformer: () => null,
  useGLTF: Object.assign(() => ({ scene: null, nodes: {} }), {
    preload: vi.fn(),
  }),
}));

describe("Profile, Experience, ATS CV & 3D Suite", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders editorial hero identity, avatar, core stack marquee, and switches copy across ID and EN", () => {
    renderHomePage();

    expect(screen.getByText("Ahmad Mulia Saputra")).toBeInTheDocument();
    expect(
      screen.getByText("Tersedia untuk Part-time & Freelance")
    ).toBeInTheDocument();
    expect(screen.getByText("Bandar Lampung · WIB")).toBeInTheDocument();
    expect(
      screen.getByTestId("profile-avatar-img").getAttribute("src")
    ).toContain("/images/profile-mullo.jpg");

    for (const label of profileData.coreStack) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(screen.getByTestId("status-badge")).toHaveTextContent(
      "Open for Part-time & Freelance"
    );
    expect(screen.getByText(profileData.headline.en)).toBeInTheDocument();
    expect(screen.getByText(profileData.bio.en[0])).toBeInTheDocument();
  });

  it("rotates hero role label every 2800ms", () => {
    vi.useFakeTimers();
    renderHomePage();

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

  it("renders numbered capabilities 01-05 with Seen in links, opens linked project case study, filters editorial timeline, and translates to EN", () => {
    renderHomePage();

    const capabilitiesBlock = screen.getByTestId("capabilities-block");
    expect(capabilitiesBlock).toHaveAttribute("id", "experience");
    expect(capabilitiesBlock).toHaveTextContent("02 / KAPABILITAS");
    expect(capabilitiesBlock).toHaveTextContent("Yang saya bangun");

    for (const num of ["01", "02", "03", "04", "05"]) {
      expect(screen.getByTestId(`capability-number-${num}`)).toHaveTextContent(
        num
      );
    }

    expect(
      screen.getByTestId("capability-row-full-stack-web")
    ).toHaveTextContent("Full-Stack Web Engineering");
    expect(
      screen.getByTestId("capability-row-interactive-3d-graphics")
    ).toHaveTextContent("Interactive 3D & Graphics");
    expect(
      screen.getByTestId("capability-row-multiplatform-mobile")
    ).toHaveTextContent("Multiplatform Mobile Apps");
    expect(
      screen.getByTestId("capability-row-practical-ai-wasm")
    ).toHaveTextContent("Practical AI & Local WASM");
    expect(
      screen.getByTestId("capability-row-testing-cicd-architecture")
    ).toHaveTextContent("Testing, CI/CD & Architecture");

    expect(capabilitiesBlock).toHaveTextContent("Terlihat di:");

    fireEvent.click(
      screen.getByTestId(
        "capability-project-link-multiplatform-mobile-mfit-gym-tracker"
      )
    );
    const modal = screen.getByTestId("case-study-modal");
    expect(modal).toBeVisible();
    expect(modal).toHaveTextContent("MFit");
    fireEvent.click(screen.getByTestId("btn-close-modal"));
    expect(screen.queryByTestId("case-study-modal")).not.toBeInTheDocument();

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

    fireEvent.click(screen.getByTestId("timeline-tab-all"));
    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(capabilitiesBlock).toHaveTextContent("02 / CAPABILITIES");
    expect(capabilitiesBlock).toHaveTextContent("What I build");
    expect(capabilitiesBlock).toHaveTextContent("Seen in:");
    expect(
      screen.getByText("Head of External Campus Division")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Head of Interests & Talents Department")
    ).toBeInTheDocument();
  });

  it("opens dynamic ATS resume modal with avatar, bilingual education, grouped skills, and 5 active projects", () => {
    renderHomePage();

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

  it("validates exported Blender keycap GLB, removes legacy wireframe module, and drives tactile HeroKeycap3D interactions", () => {
    const glbPath = path.join(process.cwd(), "public/models/mullo-keycap.glb");
    expect(fs.existsSync(glbPath)).toBe(true);
    const glbBytes = fs.readFileSync(glbPath);
    expect(glbBytes.subarray(0, 4).toString("utf8")).toBe("glTF");
    expect(glbBytes.length).toBeLessThan(150 * 1024);

    expect(
      fs.existsSync(
        path.join(process.cwd(), "src/components", ["Wireframe", "Sculptures3D.tsx"].join(""))
      )
    ).toBe(false);

    vi.useFakeTimers();
    renderHomePage();

    const stage = screen.getByTestId("card-3d-canvas");
    expect(stage).toHaveAttribute("data-theme-mode", "light");
    expect(stage).toHaveAttribute("data-pressed", "false");
    expect(screen.getByTestId("keycap-hint")).toHaveTextContent(
      "Klik atau tekan"
    );

    fireEvent.click(screen.getByTestId("btn-theme-toggle"));
    expect(stage).toHaveAttribute("data-theme-mode", "dark");

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(screen.getByTestId("keycap-hint")).toHaveTextContent(
      "Click or press"
    );

    fireEvent.click(stage);
    expect(stage).toHaveAttribute("data-pressed", "true");
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(stage).toHaveAttribute("data-pressed", "false");

    fireEvent.keyDown(window, { key: "m" });
    expect(stage).toHaveAttribute("data-pressed", "true");
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(stage).toHaveAttribute("data-pressed", "false");

    fireEvent.keyDown(window, { key: "M" });
    expect(stage).toHaveAttribute("data-pressed", "true");
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(stage).toHaveAttribute("data-pressed", "false");

    const nameInput = screen.getByTestId("input-client-name");
    fireEvent.keyDown(nameInput, { key: "m" });
    expect(stage).toHaveAttribute("data-pressed", "false");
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

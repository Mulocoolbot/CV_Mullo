import fs from "fs";
import path from "path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CapabilitiesPage, {
  metadata as capabilitiesMetadata,
} from "@/app/capabilities/page";
import ExperiencePage, {
  metadata as experienceMetadata,
} from "@/app/experience/page";
import { metadata } from "@/app/layout";
import HomePage from "@/app/page";
import { AchievementsBlock } from "@/components/AchievementsBlock";
import { EditorialTimelineBlock } from "@/components/EditorialTimelineBlock";
import { SiteShell } from "@/components/SiteShell";
import { achievementsData } from "@/data/experience";
import { profileData } from "@/data/profile";
import { projectsData } from "@/data/projects";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { setMockPathname } from "@/test/setup";
import { getAssetPath } from "@/utils/assetPath";

function renderWithShell(node: React.ReactNode, pathname = "/") {
  setMockPathname(pathname);
  return render(
    <PreferencesProvider>
      <SiteShell>{node}</SiteShell>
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

describe("Profile, Capabilities, Experience, Achievements, ATS CV & 3D Suite", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders editorial hero identity, avatar, core stack marquee, and switches copy across ID and EN", () => {
    renderWithShell(<HomePage />, "/");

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
    renderWithShell(<HomePage />, "/");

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

  it("renders compact accordion capabilities and 3 latest timeline entries on Home (/)", () => {
    renderWithShell(<HomePage />, "/");

    const capabilitiesBlock = screen.getByTestId("capabilities-block");
    expect(capabilitiesBlock).toHaveAttribute("data-variant", "home");

    for (const num of ["01", "02", "03", "04", "05"]) {
      expect(screen.getByTestId(`capability-number-${num}`)).toHaveTextContent(
        num
      );
    }

    const mobileToggle = screen.getByTestId(
      "capability-toggle-multiplatform-mobile"
    );
    expect(mobileToggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByTestId("capability-panel-multiplatform-mobile")
    ).not.toBeInTheDocument();

    fireEvent.click(mobileToggle);
    expect(mobileToggle).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByTestId("capability-panel-multiplatform-mobile")
    ).toHaveTextContent("Terlihat di:");

    fireEvent.click(
      screen.getByTestId(
        "capability-project-link-multiplatform-mobile-mfit-gym-tracker"
      )
    );
    const modal = screen.getByTestId("case-study-modal");
    expect(modal).toBeVisible();
    expect(modal).toHaveTextContent("MFit");
    fireEvent.click(screen.getByTestId("btn-close-modal"));

    expect(screen.getByTestId("link-explore-capabilities")).toHaveAttribute(
      "href",
      "/capabilities"
    );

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
      screen.queryByTestId("timeline-card-hmif-itera-staff")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("timeline-card-itera-informatics-education")
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("timeline-tab-all")).not.toBeInTheDocument();
    expect(screen.getByTestId("link-full-experience")).toHaveAttribute(
      "href",
      "/experience"
    );
  });

  it("renders expanded capabilities, Seen in modal, and grouped skills matrix on /capabilities", () => {
    expect(capabilitiesMetadata.title).toBe(
      "Capabilities & Stack | Ahmad Mulia Saputra"
    );
    renderWithShell(<CapabilitiesPage />, "/capabilities");

    expect(screen.getByTestId("breadcrumb-home")).toHaveAttribute("href", "/");
    const capabilitiesBlock = screen.getByTestId("capabilities-block");
    expect(capabilitiesBlock).toHaveAttribute("data-variant", "full");
    expect(capabilitiesBlock).toHaveTextContent("Terlihat di:");

    fireEvent.click(
      screen.getByTestId(
        "capability-project-link-multiplatform-mobile-mfit-gym-tracker"
      )
    );
    expect(screen.getByTestId("case-study-modal")).toHaveTextContent("MFit");
    fireEvent.click(screen.getByTestId("btn-close-modal"));

    const matrix = screen.getByTestId("full-skills-matrix");
    expect(matrix).toBeInTheDocument();
    expect(screen.getByTestId("skill-group-frontend-mobile")).toBeInTheDocument();
    expect(screen.getByTestId("skill-group-backend-db")).toBeInTheDocument();
    expect(screen.getByTestId("skill-group-ai-data")).toBeInTheDocument();
    expect(screen.getByTestId("skill-group-workflow-soft")).toBeInTheDocument();
    expect(screen.getByTestId("skill-item-kotlin")).toBeInTheDocument();
    expect(screen.getByTestId("skill-item-threejs-webgl")).toBeInTheDocument();
  });

  it("renders full filterable timeline on /experience with zero empty Achievements placeholder", () => {
    expect(experienceMetadata.title).toBe(
      "Experience & Education | Ahmad Mulia Saputra"
    );
    expect(achievementsData).toHaveLength(0);

    renderWithShell(<ExperiencePage />, "/experience");

    expect(screen.getByTestId("breadcrumb-home")).toHaveAttribute("href", "/");
    expect(screen.queryByTestId("achievements-block")).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/coming soon|segera hadir/i);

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
    expect(
      screen.queryByTestId("timeline-card-hmif-itera-kadiv")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("timeline-tab-leadership"));
    expect(screen.getByTestId("timeline-card-hmif-itera-kadiv")).toBeVisible();
    expect(
      screen.getByTestId("timeline-card-permikomnas-wilayah-xv")
    ).toBeVisible();
    expect(screen.getByTestId("timeline-card-hmif-itera-staff")).toBeVisible();

    fireEvent.click(screen.getByTestId("timeline-tab-education"));
    expect(
      screen.getByTestId("timeline-card-itera-informatics-education")
    ).toHaveTextContent("Institut Teknologi Sumatera");

    fireEvent.click(screen.getByTestId("timeline-tab-all"));
    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(
      screen.getByText("Head of External Campus Division")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Head of Interests & Talents Department")
    ).toBeInTheDocument();
  });

  it("renders AchievementsBlock only when items are provided", () => {
    const { rerender } = render(
      <PreferencesProvider>
        <AchievementsBlock items={[]} />
      </PreferencesProvider>
    );
    expect(screen.queryByTestId("achievements-block")).not.toBeInTheDocument();

    rerender(
      <PreferencesProvider>
        <AchievementsBlock
          items={[
            {
              id: "sample-award",
              title: {
                id: "Juara 1 Kompetisi Web",
                en: "1st Place Web Competition",
              },
              issuer: "Sample Issuer",
              year: "2026",
              summary: {
                id: "Ringkasan uji.",
                en: "Test summary.",
              },
              credentialUrl: "https://example.com/cert",
            },
          ]}
        />
      </PreferencesProvider>
    );
    expect(screen.getByTestId("achievements-block")).toBeInTheDocument();
    expect(screen.getByTestId("achievement-row-sample-award")).toHaveTextContent(
      "Juara 1 Kompetisi Web"
    );
  });

  it("opens dynamic ATS resume modal with avatar, bilingual education, grouped skills, 5 projects, and no empty Achievements section", () => {
    renderWithShell(<HomePage />, "/");

    fireEvent.click(screen.getByTestId("btn-download-cv"));
    expect(screen.getByTestId("cv-pending-banner")).toBeInTheDocument();
    expect(screen.getByTestId("ats-resume-modal")).toBeVisible();
    expect(
      screen.queryByTestId("ats-resume-achievements")
    ).not.toBeInTheDocument();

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

  it("validates exported Blender keycap kit GLB, removes legacy artifacts, and drives asymmetric M-U-L-L-O. TactileKeycapScene choreography", () => {
    const glbPath = path.join(
      process.cwd(),
      "public/models/mullo-keycap-kit.glb"
    );
    expect(fs.existsSync(glbPath)).toBe(true);
    const glbBytes = fs.readFileSync(glbPath);
    expect(glbBytes.subarray(0, 4).toString("utf8")).toBe("glTF");
    expect(glbBytes.length).toBeLessThan(150 * 1024);

    const jsonChunkLength = glbBytes.readUInt32LE(12);
    const glbJson = JSON.parse(
      glbBytes.subarray(20, 20 + jsonChunkLength).toString("utf8")
    ) as { meshes?: Array<{ name?: string }> };
    const meshNames = (glbJson.meshes ?? []).map((mesh) => mesh.name);
    for (const requiredMesh of [
      "KeycapBase",
      "KeycapCap",
      "Legend_M",
      "Legend_U",
      "Legend_L",
      "Legend_ODot",
    ]) {
      expect(meshNames).toContain(requiredMesh);
    }

    expect(
      fs.existsSync(path.join(process.cwd(), "public/models/mullo-keycap.glb"))
    ).toBe(false);
    expect(
      fs.existsSync(path.join(process.cwd(), "src/components/HeroKeycap3D.tsx"))
    ).toBe(false);
    expect(
      fs.existsSync(
        path.join(
          process.cwd(),
          "src/components",
          ["Wireframe", "Sculptures3D.tsx"].join("")
        )
      )
    ).toBe(false);

    vi.useFakeTimers();
    const { unmount } = renderWithShell(<HomePage />, "/");

    const heroScene = screen.getByTestId("hero-keycap-scene");
    expect(heroScene).toHaveAttribute("data-variant", "hero");
    expect(heroScene).toHaveAttribute("data-keys", "M,U,L,L,O.");
    expect(heroScene).toHaveAttribute("data-theme-mode", "light");
    expect(heroScene).toHaveAttribute("data-pressed", "false");

    expect(screen.getByTestId("work-keycap-scene")).toHaveAttribute(
      "data-keys",
      "M"
    );
    expect(screen.getByTestId("capabilities-keycap-scene")).toHaveAttribute(
      "data-keys",
      "U"
    );
    expect(screen.getByTestId("experience-keycap-scene")).toHaveAttribute(
      "data-keys",
      "L,L"
    );
    const contactScene = screen.getByTestId("contact-keycap-scene");
    expect(contactScene).toHaveAttribute("data-keys", "O.");

    expect(screen.getByTestId("keycap-hint")).toHaveTextContent(
      "Klik tombol atau ketik M U L L O"
    );

    fireEvent.click(screen.getByTestId("btn-theme-toggle"));
    expect(heroScene).toHaveAttribute("data-theme-mode", "dark");
    expect(contactScene).toHaveAttribute("data-theme-mode", "dark");

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(screen.getByTestId("keycap-hint")).toHaveTextContent(
      "Click keys or type M U L L O"
    );

    fireEvent.click(heroScene);
    expect(heroScene).toHaveAttribute("data-pressed", "true");
    expect(heroScene).toHaveAttribute("data-pressed-keys", "M");
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(heroScene).toHaveAttribute("data-pressed", "false");

    for (const [keyChar, expectedLegend] of [
      ["m", "M"],
      ["u", "U"],
      ["l", "L"],
      ["L", "L"],
      ["o", "O."],
    ] as const) {
      fireEvent.keyDown(window, { key: keyChar });
      expect(heroScene).toHaveAttribute("data-pressed", "true");
      expect(heroScene).toHaveAttribute("data-pressed-keys", expectedLegend);
      act(() => {
        vi.advanceTimersByTime(250);
      });
      expect(heroScene).toHaveAttribute("data-pressed", "false");
    }

    const nameInput = screen.getByTestId("input-client-name");
    fireEvent.keyDown(nameInput, { key: "m" });
    expect(heroScene).toHaveAttribute("data-pressed", "false");

    expect(document.activeElement).not.toBe(nameInput);
    fireEvent.click(contactScene);
    expect(contactScene).toHaveAttribute("data-pressed", "true");
    expect(document.activeElement).toBe(nameInput);
    act(() => {
      vi.advanceTimersByTime(250);
    });
    unmount();

    render(
      <PreferencesProvider>
        <EditorialTimelineBlock
          variant="full"
          achievements={[
            {
              id: "future-award",
              title: { id: "Penghargaan Uji", en: "Test Award" },
              issuer: "Test Issuer",
              year: "2026",
              summary: { id: "Ringkasan uji.", en: "Test summary." },
            },
          ]}
        />
      </PreferencesProvider>
    );
    expect(screen.getByTestId("experience-keycap-scene")).toHaveAttribute(
      "data-keys",
      "L"
    );
    expect(screen.getByTestId("achievements-keycap-scene")).toHaveAttribute(
      "data-keys",
      "L"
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

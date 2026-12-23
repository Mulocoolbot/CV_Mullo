import fs from "fs";
import path from "path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import WorkPage, { metadata as workMetadata } from "@/app/work/page";
import { SiteShell } from "@/components/SiteShell";
import { projectCategories, projectsData } from "@/data/projects";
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

const LOGO_PROJECT_CASES = [
  {
    id: "mfit-gym-tracker",
    expectedLogo: "/images/projects/mfit-gym-tracker/logo.svg",
    expectedBg: "dark",
    expectedSurfaceClass: "bg-[#0E1014]",
    expectedTitleId: "MFit",
    expectedTitleEn: "MFit",
  },
  {
    id: "hoax-news-detector",
    expectedLogo: "/images/projects/hoax-news-detector/logo.png",
    expectedBg: "light",
    expectedSurfaceClass: "bg-[#FFFFFF]",
    expectedTitleId: "Fact Check — Pendeteksi Berita Hoaks",
    expectedTitleEn: "Fact Check — News Verification Desk",
  },
  {
    id: "our-story",
    expectedLogo: "/images/projects/our-story/logo.svg",
    expectedBg: "dark",
    expectedSurfaceClass: "bg-[#0E1014]",
    expectedTitleId: "Our Story",
    expectedTitleEn: "Our Story",
  },
  {
    id: "marble-gp",
    expectedLogo: "/images/projects/marble-gp/logo.svg",
    expectedBg: "dark",
    expectedSurfaceClass: "bg-[#0E1014]",
    expectedTitleId: "Marble GP",
    expectedTitleEn: "Marble GP",
  },
  {
    id: "3d-porto-web",
    expectedLogo: "/images/projects/3d-porto-web/logo.png",
    expectedBg: "dark",
    expectedSurfaceClass: "bg-[#0E1014]",
    expectedTitleId: "3D Interactive Web",
    expectedTitleEn: "3D Interactive Web",
  },
] as const;

describe("Portfolio Suite (Curated Home, /work Archive, Index Table & Logos)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("curates Home (/) to exactly 4 featured projects with View all projects CTA linking to /work", () => {
    renderWithShell(<HomePage />, "/");

    const cardIds = Array.from(
      document.querySelectorAll('[data-testid^="project-card-"]')
    ).map((el) => el.getAttribute("data-testid"));

    expect(cardIds).toEqual([
      "project-card-mfit-gym-tracker",
      "project-card-hoax-news-detector",
      "project-card-our-story",
      "project-card-marble-gp",
    ]);
    expect(
      screen.queryByTestId("project-card-3d-porto-web")
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("filter-tab-all")).not.toBeInTheDocument();
    expect(screen.queryByTestId("view-mode-table")).not.toBeInTheDocument();

    const viewAllLink = screen.getByTestId("link-view-all-projects");
    expect(viewAllLink).toHaveAttribute("href", "/work");
    expect(viewAllLink).toHaveTextContent(
      `Lihat semua proyek (${projectsData.length})`
    );

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(viewAllLink).toHaveTextContent(
      `View all projects (${projectsData.length})`
    );
  });

  it("renders all 5 projects, 4 category tabs, breadcrumb, and Cards/Index Table toggle on /work", () => {
    expect(workMetadata.title).toBe("Work & Projects | Ahmad Mulia Saputra");
    expect(projectCategories.map((c) => c.id)).toEqual([
      "all",
      "mobile",
      "web",
      "ai-data",
    ]);
    expect(projectsData.map((p) => p.id)).toEqual([
      "mfit-gym-tracker",
      "hoax-news-detector",
      "our-story",
      "marble-gp",
      "3d-porto-web",
    ]);

    renderWithShell(<WorkPage />, "/work");

    expect(screen.getByTestId("breadcrumb-home")).toHaveAttribute("href", "/");

    const filterGroup = screen.getByRole("group", {
      name: /Filter kategori proyek/i,
    });
    const tabIds = within(filterGroup)
      .getAllByRole("button")
      .map((btn) => btn.getAttribute("data-testid"));
    expect(tabIds).toEqual([
      "filter-tab-all",
      "filter-tab-mobile",
      "filter-tab-web",
      "filter-tab-ai-data",
    ]);

    const cardIds = Array.from(
      document.querySelectorAll('[data-testid^="project-card-"]')
    ).map((el) => el.getAttribute("data-testid"));
    expect(cardIds).toEqual([
      "project-card-mfit-gym-tracker",
      "project-card-hoax-news-detector",
      "project-card-our-story",
      "project-card-marble-gp",
      "project-card-3d-porto-web",
    ]);

    fireEvent.click(screen.getByTestId("view-mode-table"));
    const table = screen.getByTestId("projects-index-table");
    expect(table).toBeInTheDocument();
    expect(screen.queryByTestId("project-card-mfit-gym-tracker")).toBeNull();

    for (const project of projectsData) {
      expect(within(table).getByTestId(`table-row-${project.id}`)).toBeInTheDocument();
      expect(project.year).toBeTruthy();
    }
    expect(within(table).getByTestId("table-row-3d-porto-web")).toHaveTextContent("2025");
    expect(within(table).getByTestId("table-link-demo-our-story")).toHaveAttribute(
      "href",
      "https://our-story-ten-black.vercel.app"
    );

    fireEvent.click(screen.getByTestId("table-btn-case-study-marble-gp"));
    expect(screen.getByTestId("case-study-modal")).toHaveTextContent("Marble GP");
    fireEvent.click(screen.getByTestId("btn-close-modal"));

    fireEvent.click(screen.getByTestId("view-mode-cards"));
    expect(screen.queryByTestId("projects-index-table")).toBeNull();
    expect(screen.getByTestId("project-card-3d-porto-web")).toBeInTheDocument();
  });

  it("partitions projects accurately across the 4 category filter tabs on /work", () => {
    renderWithShell(<WorkPage />, "/work");

    fireEvent.click(screen.getByTestId("filter-tab-mobile"));
    expect(
      screen.getByTestId("project-card-mfit-gym-tracker")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("project-card-hoax-news-detector")
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("project-card-our-story")).not.toBeInTheDocument();
    expect(screen.queryByTestId("project-card-marble-gp")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("project-card-3d-porto-web")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("filter-tab-web"));
    expect(screen.getByTestId("project-card-our-story")).toBeInTheDocument();
    expect(screen.getByTestId("project-card-marble-gp")).toBeInTheDocument();
    expect(screen.getByTestId("project-card-3d-porto-web")).toBeInTheDocument();
    expect(
      screen.queryByTestId("project-card-mfit-gym-tracker")
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("project-card-hoax-news-detector")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("filter-tab-ai-data"));
    expect(
      screen.getByTestId("project-card-hoax-news-detector")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("project-card-mfit-gym-tracker")
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("project-card-our-story")).not.toBeInTheDocument();
    expect(screen.queryByTestId("project-card-marble-gp")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("project-card-3d-porto-web")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("filter-tab-all"));
    for (const item of LOGO_PROJECT_CASES) {
      expect(screen.getByTestId(`project-card-${item.id}`)).toBeInTheDocument();
    }
  });

  it("validates all active project screenshots exist as real PNGs with matching ID/EN captions", () => {
    renderWithShell(<WorkPage />, "/work");

    for (const project of projectsData) {
      expect(project.screenshots.length).toBeGreaterThanOrEqual(1);

      for (const screenshotPath of project.screenshots) {
        expect(screenshotPath.endsWith(".png")).toBe(true);
        const fullPath = path.join(process.cwd(), "public", screenshotPath);
        expect(fs.existsSync(fullPath)).toBe(true);
        expect(fs.statSync(fullPath).size).toBeGreaterThan(1000);
      }

      expect(project.screenshotCaptions.id).toHaveLength(
        project.screenshots.length
      );
      expect(project.screenshotCaptions.en).toHaveLength(
        project.screenshots.length
      );
      expect(
        screen.getByTestId(`project-screen-count-${project.id}`)
      ).toHaveTextContent(`${project.screenshots.length} Layar`);
    }
  });

  it("displays official logo-first thumbnails with contrast surfaces, basePath safety, and screenshot fallback", () => {
    renderWithShell(<WorkPage />, "/work");

    for (const item of LOGO_PROJECT_CASES) {
      const project = projectsData.find((p) => p.id === item.id);
      expect(project?.logo).toBe(item.expectedLogo);
      expect(project?.logoBg).toBe(item.expectedBg);

      const diskPath = path.join(process.cwd(), "public", item.expectedLogo);
      expect(fs.existsSync(diskPath)).toBe(true);
      const buffer = fs.readFileSync(diskPath);
      expect(buffer.length).toBeGreaterThan(200);
      if (item.expectedLogo.endsWith(".svg")) {
        expect(buffer.toString("utf8")).toContain("<svg");
      } else {
        expect(buffer.subarray(0, 4).toString("hex")).toBe("89504e47");
      }

      const thumb = screen.getByTestId(`project-thumb-${item.id}`);
      expect(thumb).toHaveAttribute("data-thumb-mode", "logo");
      expect(thumb).toHaveAttribute("data-logo-bg", item.expectedBg);
      expect(thumb.getAttribute("src")).toContain(item.expectedLogo);
      expect(thumb).toHaveAttribute("alt", `Logo resmi ${item.expectedTitleId}`);
      expect(thumb).toHaveClass(
        "object-contain",
        "max-h-[55%]",
        "max-w-[65%]"
      );
      expect(thumb.closest("div.h-40")).toHaveClass(item.expectedSurfaceClass);

      const prefixed = getAssetPath(item.expectedLogo, "/CV_Mullo");
      expect(prefixed).toBe(`/CV_Mullo${item.expectedLogo}`);
      expect(getAssetPath(prefixed, "/CV_Mullo")).toBe(prefixed);
    }

    fireEvent.click(screen.getByTestId("btn-theme-toggle"));
    expect(screen.getByTestId("theme-container")).toHaveAttribute(
      "data-theme",
      "dark"
    );
    for (const item of LOGO_PROJECT_CASES) {
      const thumb = screen.getByTestId(`project-thumb-${item.id}`);
      expect(thumb.closest("div.h-40")).toHaveClass(item.expectedSurfaceClass);
    }

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    for (const item of LOGO_PROJECT_CASES) {
      expect(screen.getByTestId(`project-thumb-${item.id}`)).toHaveAttribute(
        "alt",
        `${item.expectedTitleEn} official logo`
      );
    }

    fireEvent.error(screen.getByTestId("project-thumb-mfit-gym-tracker"));
    const fallbackThumb = screen.getByTestId("project-thumb-mfit-gym-tracker");
    expect(fallbackThumb).toHaveAttribute("data-thumb-mode", "screenshot");
    expect(fallbackThumb.getAttribute("src")).toContain("screen-1.png");
  });

  it("removes GitHub repository metadata and links from cards, table, and modals while preserving contact GitHub", () => {
    for (const project of projectsData) {
      const record = project as unknown as Record<string, unknown>;
      expect("githubUrl" in record).toBe(false);
      expect("repoUrl" in record).toBe(false);
      expect("github" in record).toBe(false);
      expect("releaseUrl" in record).toBe(false);
    }

    renderWithShell(<WorkPage />, "/work");

    const assertNoRepoLinksInPortfolio = () => {
      const repoHrefPattern =
        /github\.com\/Mulocoolbot\/(?!Gym-Tracker\/releases\/download\/)/i;
      for (const anchor of document.querySelectorAll("a[href]")) {
        expect(anchor.getAttribute("href") ?? "").not.toMatch(repoHrefPattern);
      }

      const portfolio = screen.getByTestId("portfolio-section");
      for (const anchor of within(portfolio).queryAllByRole("link")) {
        const href = anchor.getAttribute("href") ?? "";
        if (href.includes("github.com")) {
          expect(href).toMatch(/\/releases\/download\//);
        }
        expect(anchor.textContent).not.toMatch(
          /\b(GitHub|GitHub Repository|Source Code|Repository)\b/i
        );
      }

      for (const project of projectsData) {
        expect(
          within(portfolio).queryByTestId(`link-github-${project.id}`)
        ).not.toBeInTheDocument();

        fireEvent.click(
          within(portfolio).getByTestId(`btn-case-study-${project.id}`)
        );
        const modal = screen.getByTestId("case-study-modal");
        for (const anchor of within(modal).queryAllByRole("link")) {
          const href = anchor.getAttribute("href") ?? "";
          if (href.includes("github.com")) {
            expect(href).toMatch(/\/releases\/download\//);
          }
          expect(anchor.textContent).not.toMatch(
            /\b(GitHub|GitHub Repository|Source Code|Repository)\b/i
          );
        }
        expect(modal).not.toHaveTextContent(
          /GitHub Repository|Rilis GitHub terbaru|Latest GitHub release/i
        );
        fireEvent.click(screen.getByTestId("btn-close-modal"));
      }
    };

    assertNoRepoLinksInPortfolio();
    fireEvent.click(screen.getByTestId("view-mode-table"));
    const table = screen.getByTestId("projects-index-table");
    for (const anchor of within(table).queryAllByRole("link")) {
      const href = anchor.getAttribute("href") ?? "";
      if (href.includes("github.com")) {
        expect(href).toMatch(/\/releases\/download\//);
      }
    }
    fireEvent.click(screen.getByTestId("view-mode-cards"));

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    assertNoRepoLinksInPortfolio();

    expect(screen.getByTestId("contact-github-link")).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot"
    );
  });

  it("balances card and modal footer action grids across 1-action and 2-action projects", () => {
    renderWithShell(<WorkPage />, "/work");

    for (const id of [
      "mfit-gym-tracker",
      "hoax-news-detector",
      "our-story",
      "marble-gp",
    ]) {
      expect(screen.getByTestId(`project-card-${id}`)).toHaveClass(
        "h-full",
        "flex-col"
      );
      const actionBar = screen.getByTestId(`project-actions-${id}`);
      expect(actionBar).toHaveAttribute("data-action-count", "2");
      expect(actionBar).toHaveClass("mt-auto", "grid");
      expect(actionBar.className).toMatch(/grid-cols-/);
    }

    expect(screen.getByTestId("project-card-3d-porto-web")).toHaveClass(
      "h-full",
      "flex-col"
    );
    const singleActionBar = screen.getByTestId("project-actions-3d-porto-web");
    expect(singleActionBar).toHaveAttribute("data-action-count", "1");
    expect(singleActionBar).toHaveClass("mt-auto", "grid", "grid-cols-1");
    expect(screen.getByTestId("btn-case-study-3d-porto-web")).toHaveClass(
      "w-full"
    );

    expect(
      screen.getByTestId("link-demo-hoax-news-detector")
    ).toHaveAttribute(
      "href",
      "https://sistem-pendeteksi-berita-hoaks.vercel.app/"
    );
    expect(screen.getByTestId("link-demo-our-story")).toHaveAttribute(
      "href",
      "https://our-story-ten-black.vercel.app"
    );
    expect(screen.getByTestId("link-demo-marble-gp")).toHaveAttribute(
      "href",
      "https://marble-gp-c7e83.web.app"
    );

    for (const id of ["hoax-news-detector", "our-story", "marble-gp"]) {
      fireEvent.click(screen.getByTestId(`btn-case-study-${id}`));
      expect(screen.getByTestId("modal-footer-actions")).toHaveClass(
        "sm:justify-between"
      );
      expect(
        screen.getByTestId(`modal-link-demo-${id}`)
      ).toBeInTheDocument();
      fireEvent.click(screen.getByTestId("btn-close-modal"));
    }

    fireEvent.click(screen.getByTestId("btn-case-study-3d-porto-web"));
    expect(screen.getByTestId("modal-footer-actions")).toHaveClass(
      "sm:justify-end"
    );
    expect(
      screen.queryByTestId("modal-link-demo-3d-porto-web")
    ).not.toBeInTheDocument();
  });

  it("supports card 3D perspective tilt, modal carousel, thumbnail clicks, keyboard navigation, and layered Escape lightbox", () => {
    renderWithShell(<WorkPage />, "/work");

    const card = screen.getByTestId("project-card-mfit-gym-tracker");
    fireEvent.mouseMove(card, { clientX: 120, clientY: 80 });
    expect(card).toHaveAttribute("data-tilt-active", "true");
    fireEvent.mouseLeave(card);
    expect(card).toHaveAttribute("data-tilt-active", "false");

    fireEvent.click(screen.getByTestId("btn-case-study-hoax-news-detector"));
    const modal = screen.getByTestId("case-study-modal");
    expect(modal).toBeVisible();
    expect(modal).toHaveTextContent(
      /pencarian lintas sumber dengan judul serupa/i
    );

    const hoaxProject = projectsData.find((p) => p.id === "hoax-news-detector");
    const lastIndex = (hoaxProject?.screenshots.length ?? 1) - 1;
    fireEvent.click(screen.getByTestId(`btn-thumb-${lastIndex}`));
    expect(
      screen.getByTestId("modal-active-screenshot").getAttribute("src")
    ).toBe(hoaxProject?.screenshots[lastIndex]);
    fireEvent.click(screen.getByTestId("btn-close-modal"));
    expect(screen.queryByTestId("case-study-modal")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("btn-case-study-3d-porto-web"));
    expect(
      screen.getByTestId("modal-active-screenshot").getAttribute("src")
    ).toContain("screen-1.png");

    fireEvent.click(screen.getByTestId("btn-next-screen"));
    expect(
      screen.getByTestId("modal-active-screenshot").getAttribute("src")
    ).toContain("screen-2.png");
    fireEvent.click(screen.getByTestId("btn-prev-screen"));
    expect(
      screen.getByTestId("modal-active-screenshot").getAttribute("src")
    ).toContain("screen-1.png");

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(
      screen.getByTestId("modal-active-screenshot").getAttribute("src")
    ).toContain("screen-2.png");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(
      screen.getByTestId("modal-active-screenshot").getAttribute("src")
    ).toContain("screen-1.png");

    fireEvent.click(screen.getByTestId("btn-open-lightbox"));
    expect(screen.getByTestId("screenshot-lightbox")).toBeVisible();
    fireEvent.click(screen.getByTestId("btn-close-lightbox"));
    expect(screen.queryByTestId("screenshot-lightbox")).not.toBeInTheDocument();
    expect(screen.getByTestId("case-study-modal")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("btn-open-lightbox"));
    expect(screen.getByTestId("screenshot-lightbox")).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("screenshot-lightbox")).not.toBeInTheDocument();
    expect(screen.getByTestId("case-study-modal")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("case-study-modal")).not.toBeInTheDocument();
  });
});

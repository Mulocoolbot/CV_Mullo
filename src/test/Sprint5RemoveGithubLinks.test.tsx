import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { projectsData } from "@/data/projects";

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

describe("Sprint 5 Portfolio GitHub Removal & Layout Rebalance Suite", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("removes GitHub repository metadata from all 6 projects while preserving MFit auto-download and Sprint 4 logos", () => {
    expect(projectsData).toHaveLength(6);

    for (const project of projectsData) {
      const record = project as unknown as Record<string, unknown>;
      expect("githubUrl" in record).toBe(false);
      expect("repoUrl" in record).toBe(false);
      expect("github" in record).toBe(false);
      expect("releaseUrl" in record).toBe(false);
    }

    const mfit = projectsData.find((p) => p.id === "mfit-gym-tracker");
    expect(mfit?.downloadConfig?.apiEndpoint).toBe(
      "https://api.github.com/repos/Mulocoolbot/Gym-Tracker/releases/latest"
    );
    expect(mfit?.downloadConfig?.fallbackAssets).toHaveLength(2);
    expect(mfit?.logo).toBe("/images/projects/mfit-gym-tracker/logo.svg");
  });

  it("renders zero GitHub repository links or labels across portfolio cards and modals in ID and EN", () => {
    render(<HomePage />);

    const verifyNoGithubRepoInPortfolio = () => {
      const repoHrefPattern =
        /github\.com\/Mulocoolbot\/(?!Gym-Tracker\/releases\/download\/)/i;
      const allDocAnchors = document.querySelectorAll("a[href]");
      for (const anchor of allDocAnchors) {
        const href = anchor.getAttribute("href") ?? "";
        expect(href).not.toMatch(repoHrefPattern);
      }

      const portfolio = screen.getByTestId("portfolio-section");
      const anchors = within(portfolio).queryAllByRole("link");

      for (const anchor of anchors) {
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
        const modalAnchors = within(modal).queryAllByRole("link");
        for (const anchor of modalAnchors) {
          const href = anchor.getAttribute("href") ?? "";
          if (href.includes("github.com")) {
            expect(href).toMatch(/\/releases\/download\//);
          }
          expect(anchor.textContent).not.toMatch(
            /\b(GitHub|GitHub Repository|Source Code|Repository)\b/i
          );
        }
        expect(modal).not.toHaveTextContent(/GitHub Repository|Rilis GitHub terbaru|Latest GitHub release/i);

        fireEvent.click(screen.getByTestId("btn-close-modal"));
      }
    };

    verifyNoGithubRepoInPortfolio();

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    verifyNoGithubRepoInPortfolio();
  });

  it("applies uniform card height and adaptive 1-action vs 2-action footer grids", () => {
    render(<HomePage />);

    const twoActionIds = ["mfit-gym-tracker", "hoax-news-detector"];
    const oneActionIds = [
      "meta-trade-journal",
      "3d-porto-web",
      "sistem-presensi-murid",
      "milo-ai",
    ];

    for (const id of twoActionIds) {
      const card = screen.getByTestId(`project-card-${id}`);
      expect(card).toHaveClass("h-full", "flex-col");

      const actionBar = screen.getByTestId(`project-actions-${id}`);
      expect(actionBar).toHaveAttribute("data-action-count", "2");
      expect(actionBar).toHaveClass("mt-auto", "grid");
      expect(actionBar.className).toMatch(/grid-cols-/);
    }

    for (const id of oneActionIds) {
      const card = screen.getByTestId(`project-card-${id}`);
      expect(card).toHaveClass("h-full", "flex-col");

      const actionBar = screen.getByTestId(`project-actions-${id}`);
      expect(actionBar).toHaveAttribute("data-action-count", "1");
      expect(actionBar).toHaveClass("mt-auto", "grid", "grid-cols-1");

      const detailButton = screen.getByTestId(`btn-case-study-${id}`);
      expect(detailButton).toHaveClass("w-full");
    }
  });

  it("balances modal footer actions cleanly and preserves personal GitHub contact card", () => {
    render(<HomePage />);

    fireEvent.click(screen.getByTestId("btn-case-study-hoax-news-detector"));
    const demoFooter = screen.getByTestId("modal-footer-actions");
    expect(demoFooter).toHaveClass("sm:justify-between");
    expect(
      screen.getByTestId("modal-link-demo-hoax-news-detector")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("btn-close-modal"));

    fireEvent.click(screen.getByTestId("btn-case-study-milo-ai"));
    const closeOnlyFooter = screen.getByTestId("modal-footer-actions");
    expect(closeOnlyFooter).toHaveClass("sm:justify-end");
    expect(
      screen.queryByTestId("modal-link-demo-milo-ai")
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("btn-close-modal"));

    expect(screen.getByTestId("contact-card-github")).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot"
    );
  });

  it("preserves MFit auto-download and Sprint 4 logo surfaces across Light and Dark modes (BB-5.3)", () => {
    render(<HomePage />);

    const logoExpectations = [
      { id: "mfit-gym-tracker", surfaceClass: "bg-[#0E1014]" },
      { id: "hoax-news-detector", surfaceClass: "bg-[#FFFFFF]" },
      { id: "3d-porto-web", surfaceClass: "bg-[#0E1014]" },
    ];

    for (const expectedTheme of ["light", "dark"] as const) {
      const themeContainer = screen.getByTestId("theme-container");
      if (themeContainer.getAttribute("data-theme") !== expectedTheme) {
        fireEvent.click(screen.getByTestId("btn-theme-toggle"));
      }
      expect(themeContainer).toHaveAttribute("data-theme", expectedTheme);

      for (const item of logoExpectations) {
        const thumb = screen.getByTestId(`project-thumb-${item.id}`);
        expect(thumb).toHaveAttribute("data-thumb-mode", "logo");
        expect(thumb.closest("div.h-40")).toHaveClass(item.surfaceClass);
      }

      const cardDownload = screen.getByTestId("btn-download-mfit-gym-tracker");
      expect(cardDownload).toHaveAttribute("download", "MFit.apk");
      expect(cardDownload).toHaveAttribute(
        "href",
        "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.1.1/MFit.apk"
      );

      fireEvent.click(screen.getByTestId("btn-case-study-mfit-gym-tracker"));
      expect(
        screen.getByTestId("modal-btn-download-mfit-gym-tracker-android")
      ).toHaveAttribute("download", "MFit.apk");
      expect(
        screen.getByTestId("modal-btn-download-mfit-gym-tracker-ios")
      ).toHaveAttribute("download", "MFit-ios-unsigned.ipa");
      fireEvent.click(screen.getByTestId("btn-close-modal"));
    }
  });
});

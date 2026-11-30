import fs from "fs";
import path from "path";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { projectsData } from "@/data/projects";
import { getAssetPath } from "@/utils/assetPath";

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
    id: "3d-porto-web",
    expectedLogo: "/images/projects/3d-porto-web/logo.png",
    expectedBg: "dark",
    expectedSurfaceClass: "bg-[#0E1014]",
    expectedTitleId: "3D Interactive Web",
    expectedTitleEn: "3D Interactive Web",
  },
] as const;

const SCREENSHOT_PROJECT_IDS = [
  "meta-trade-journal",
  "sistem-presensi-murid",
  "milo-ai",
] as const;

describe("Sprint 4 Official Project Logos & Card Thumbnails", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("BB-4.1: stores valid official logo files on disk and renders unstretched object-contain thumbnails with fallback", () => {
    render(<HomePage />);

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

  it("BB-4.2: renders screenshot thumbnails on the other 3 cards and preserves modal screenshot gallery for all 6 projects", () => {
    render(<HomePage />);

    for (const id of SCREENSHOT_PROJECT_IDS) {
      const thumb = screen.getByTestId(`project-thumb-${id}`);
      expect(thumb).toHaveAttribute("data-thumb-mode", "screenshot");
      expect(thumb.getAttribute("src")).toContain("screen-1.png");
      expect(thumb).toHaveClass("object-cover");
    }

    for (const project of projectsData) {
      expect(screen.getByTestId(`link-github-${project.id}`)).toHaveAttribute(
        "href",
        project.githubUrl
      );

      fireEvent.click(screen.getByTestId(`btn-case-study-${project.id}`));
      expect(
        screen.getByTestId("modal-active-screenshot").getAttribute("src")
      ).toContain(`/images/projects/${project.id}/screen-1.png`);

      if (project.screenshots.length > 1) {
        fireEvent.click(screen.getByTestId("btn-next-screen"));
        expect(
          screen.getByTestId("modal-active-screenshot").getAttribute("src")
        ).toContain(`/images/projects/${project.id}/screen-2.png`);
      }

      fireEvent.click(screen.getByTestId("btn-close-modal"));
    }
  });

  it("BB-4.3: preserves high-contrast logo surfaces across Light and Dark themes", () => {
    render(<HomePage />);

    const container = screen.getByTestId("theme-container");
    expect(container).toHaveAttribute("data-theme", "light");

    for (const item of LOGO_PROJECT_CASES) {
      const thumb = screen.getByTestId(`project-thumb-${item.id}`);
      const surface = thumb.closest("div.h-40");
      expect(surface).toHaveClass(item.expectedSurfaceClass);
    }

    fireEvent.click(screen.getByTestId("btn-theme-toggle"));
    expect(container).toHaveAttribute("data-theme", "dark");

    for (const item of LOGO_PROJECT_CASES) {
      const thumb = screen.getByTestId(`project-thumb-${item.id}`);
      const surface = thumb.closest("div.h-40");
      expect(surface).toHaveClass(item.expectedSurfaceClass);
    }
  });

  it("BB-4.4: prefixes logo paths safely with basePath /CV_Mullo without double-prefixing", () => {
    for (const item of LOGO_PROJECT_CASES) {
      const prefixed = getAssetPath(item.expectedLogo, "/CV_Mullo");
      expect(prefixed).toBe(`/CV_Mullo${item.expectedLogo}`);
      expect(getAssetPath(prefixed, "/CV_Mullo")).toBe(prefixed);
    }
  });
});

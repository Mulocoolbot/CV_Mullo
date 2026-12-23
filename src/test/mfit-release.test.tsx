import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { SiteShell } from "@/components/SiteShell";
import { projectsData } from "@/data/projects";
import {
  parseGithubReleasePayload,
  resetReleaseRequestCache,
} from "@/hooks/useMfitRelease";
import { PreferencesProvider } from "@/hooks/usePreferences";

function renderHomePage() {
  return render(
    <PreferencesProvider>
      <SiteShell>
        <HomePage />
      </SiteShell>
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

const mfitConfig = projectsData.find((p) => p.id === "mfit-gym-tracker")
  ?.downloadConfig;

describe("MFit Release & Auto-Download Suite", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetReleaseRequestCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("prefers release MFit.apk over MFit-debug.apk and extracts iOS .ipa", () => {
    expect(mfitConfig).toBeDefined();
    if (!mfitConfig) return;

    const parsed = parseGithubReleasePayload(
      {
        tag_name: "v2.2.0",
        published_at: "2026-12-01T10:00:00Z",
        assets: [
          {
            name: "MFit-debug.apk",
            size: 25461823,
            browser_download_url:
              "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit-debug.apk",
          },
          {
            name: "MFit-ios-unsigned.ipa",
            size: 13520808,
            browser_download_url:
              "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit-ios-unsigned.ipa",
          },
          {
            name: "MFit.apk",
            size: 10944371,
            browser_download_url:
              "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit.apk",
          },
        ],
      },
      mfitConfig
    );

    expect(parsed).not.toBeNull();
    expect(parsed?.version).toBe("v2.2.0");
    expect(parsed?.assets).toHaveLength(2);
    expect(parsed?.assets[0]).toMatchObject({
      platform: "android",
      fileName: "MFit.apk",
      downloadUrl:
        "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit.apk",
    });
    expect(parsed?.assets[1]).toMatchObject({
      platform: "ios",
      fileName: "MFit-ios-unsigned.ipa",
      downloadUrl:
        "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit-ios-unsigned.ipa",
    });
  });

  it("caches GitHub API release in sessionStorage and updates card and modal with one fetch", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: "v2.2.0",
        published_at: "2026-12-01T10:00:00Z",
        assets: [
          {
            name: "MFit-debug.apk",
            size: 25000000,
            browser_download_url:
              "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit-debug.apk",
          },
          {
            name: "MFit.apk",
            size: 11000000,
            browser_download_url:
              "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit.apk",
          },
          {
            name: "MFit-ios-unsigned.ipa",
            size: 14000000,
            browser_download_url:
              "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit-ios-unsigned.ipa",
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    renderHomePage();

    await waitFor(() => {
      expect(
        screen.getByTestId("badge-version-mfit-gym-tracker")
      ).toHaveTextContent("v2.2.0");
    });

    const cardDownload = screen.getByTestId("btn-download-mfit-gym-tracker");
    expect(cardDownload).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit.apk"
    );
    expect(cardDownload).not.toHaveAttribute("target", "_blank");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId("btn-case-study-mfit-gym-tracker"));

    expect(
      screen.getByTestId("modal-download-section-mfit-gym-tracker")
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByTestId("modal-release-version-mfit-gym-tracker")
      ).toHaveTextContent("v2.2.0");
    });
    expect(
      screen.getByTestId("modal-btn-download-mfit-gym-tracker-android")
    ).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit.apk"
    );
    expect(
      screen.getByTestId("modal-btn-download-mfit-gym-tracker-ios")
    ).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.2.0/MFit-ios-unsigned.ipa"
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to static v2.1.1 direct downloads on GitHub 403 and supports retry", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 403 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          tag_name: "v2.1.2",
          published_at: "2026-12-01T12:00:00Z",
          assets: [
            {
              name: "MFit.apk",
              size: 10944371,
              browser_download_url:
                "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.1.2/MFit.apk",
            },
          ],
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    renderHomePage();

    fireEvent.click(screen.getByTestId("btn-case-study-mfit-gym-tracker"));

    await waitFor(() => {
      expect(
        screen.getByTestId("btn-retry-release-mfit-gym-tracker")
      ).toBeInTheDocument();
    });

    expect(
      screen.getByTestId("modal-btn-download-mfit-gym-tracker-android")
    ).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.1.1/MFit.apk"
    );
    expect(
      screen.getByTestId("modal-btn-download-mfit-gym-tracker-ios")
    ).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot/Gym-Tracker/releases/download/v2.1.1/MFit-ios-unsigned.ipa"
    );

    fireEvent.click(screen.getByTestId("btn-retry-release-mfit-gym-tracker"));

    await waitFor(() => {
      expect(
        screen.getByTestId("modal-release-version-mfit-gym-tracker")
      ).toHaveTextContent("v2.1.2");
    });
  });

  it("updates MFit download labels and notes across ID and EN", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 })
    );

    renderHomePage();

    expect(
      screen.getByTestId("btn-download-mfit-gym-tracker")
    ).toHaveTextContent("Unduh MFit");

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));

    expect(
      screen.getByTestId("btn-download-mfit-gym-tracker")
    ).toHaveTextContent("Download MFit");

    fireEvent.click(screen.getByTestId("btn-case-study-mfit-gym-tracker"));

    const modalSection = screen.getByTestId(
      "modal-download-section-mfit-gym-tracker"
    );
    expect(modalSection).toHaveTextContent("Official Installer Download");
    expect(modalSection).toHaveTextContent("Download Android (.apk)");
    expect(modalSection).toHaveTextContent("Download iOS (.ipa)");
    expect(modalSection).toHaveTextContent("Sideloadly, AltStore, or SideStore");

    await waitFor(() => {
      expect(
        screen.getByTestId("btn-retry-release-mfit-gym-tracker")
      ).toBeInTheDocument();
    });
  });

  it("keeps MFit direct download links consistent across Light and Dark themes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 })
    );

    renderHomePage();

    for (const expectedTheme of ["light", "dark"] as const) {
      const container = screen.getByTestId("theme-container");
      if (container.getAttribute("data-theme") !== expectedTheme) {
        fireEvent.click(screen.getByTestId("btn-theme-toggle"));
      }
      expect(container).toHaveAttribute("data-theme", expectedTheme);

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
      await waitFor(() => {
        expect(
          screen.getByTestId("btn-retry-release-mfit-gym-tracker")
        ).toBeInTheDocument();
      });
      fireEvent.click(screen.getByTestId("btn-close-modal"));
    }
  });
});

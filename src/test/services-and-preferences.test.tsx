import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import Lenis from "lenis";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import WorkPage from "@/app/work/page";
import { SiteShell } from "@/components/SiteShell";
import { SmoothScrollProvider, useSmoothScroll } from "@/components/SmoothScrollProvider";
import { contactConfig, openToOpportunities } from "@/data/services";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { setMockPathname } from "@/test/setup";
import { GMAIL_API_ENDPOINT } from "@/utils/gmailService";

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

function resetDesktopEnvironment() {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: 1024,
  });
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
  Object.defineProperty(navigator, "maxTouchPoints", {
    writable: true,
    configurable: true,
    value: 0,
  });
}

describe("Contact Footer, Multi-Page Navigation, Preferences & Responsive UI Suite", () => {
  beforeEach(() => {
    localStorage.clear();
    resetDesktopEnvironment();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("removes pricing package cards and renders editorial contact footer with open-to list, direct links, copy email, and back-to-top", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      writable: true,
      configurable: true,
      value: { writeText: writeTextMock },
    });
    const lenisScrollSpy = vi
      .spyOn(Lenis.prototype, "scrollTo")
      .mockImplementation(() => {});

    renderWithShell(<HomePage />, "/");

    expect(screen.queryByTestId("services-catalog-block")).toBeNull();
    expect(screen.queryByTestId("primary-packages-grid")).toBeNull();
    expect(screen.queryByTestId("custom-consultation-banner")).toBeNull();
    expect(document.body.textContent).not.toContain("Mulai Rp 500.000");
    expect(document.body.textContent).not.toContain("Mulai Rp 1.500.000");

    const footer = screen.getByTestId("contact-footer-section");
    expect(footer).toHaveAttribute("id", "contact");
    expect(footer.tagName).toBe("FOOTER");
    expect(footer).toHaveTextContent("Mari berdiskusi");
    expect(footer).toHaveTextContent(
      "© 2026 Ahmad Mulia Saputra · Bandar Lampung, WIB"
    );

    const openToList = screen.getByTestId("open-to-list");
    for (const item of openToOpportunities) {
      expect(openToList).toHaveTextContent(item.id);
    }

    expect(screen.getByTestId("contact-email-link")).toHaveAttribute(
      "href",
      `mailto:${contactConfig.email}`
    );
    expect(
      screen.getByTestId("contact-whatsapp-link").getAttribute("href")
    ).toContain(`https://wa.me/${contactConfig.whatsappApiNumber}`);
    expect(screen.getByTestId("contact-github-link")).toHaveAttribute(
      "href",
      contactConfig.githubUrl
    );
    expect(screen.getByTestId("contact-instagram-link")).toHaveAttribute(
      "href",
      contactConfig.instagramUrl
    );

    const copyBtn = screen.getByTestId("btn-copy-email");
    expect(copyBtn).toHaveTextContent("Salin email");
    fireEvent.click(copyBtn);
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(contactConfig.email);
      expect(copyBtn).toHaveTextContent("Tersalin!");
      expect(copyBtn).toHaveAttribute("data-copied", "true");
    });

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(footer).toHaveTextContent("Let's talk");
    expect(copyBtn).toHaveTextContent("Copied!");
    for (const item of openToOpportunities) {
      expect(openToList).toHaveTextContent(item.en);
    }

    fireEvent.click(screen.getByTestId("btn-back-to-top"));
    expect(lenisScrollSpy).toHaveBeenCalledWith(0, { force: true });
  });

  it("validates contact form, builds WhatsApp/Gmail links, and dispatches Gmail API inquiry", async () => {
    renderWithShell(<HomePage />, "/");

    fireEvent.click(screen.getByTestId("btn-send-gmail-api"));
    await waitFor(() => {
      expect(screen.getByTestId("email-dispatch-status")).toHaveTextContent(
        "alamat email pengirim yang valid"
      );
    });

    fireEvent.click(screen.getByTestId("btn-inquiry-recruitment"));
    fireEvent.change(screen.getByTestId("input-client-name"), {
      target: { value: "HRD Tokopedia" },
    });
    fireEvent.change(screen.getByTestId("input-client-email"), {
      target: { value: "talent@tokopedia.com" },
    });
    fireEvent.change(screen.getByTestId("input-project-notes"), {
      target: { value: "Offering posisi Mobile Developer" },
    });

    const whatsappHref =
      screen.getByTestId("btn-send-whatsapp").getAttribute("href") ?? "";
    expect(whatsappHref.startsWith("https://wa.me/6282280113212?text=")).toBe(
      true
    );
    expect(whatsappHref).toContain(encodeURIComponent("HRD Tokopedia"));
    expect(whatsappHref).toContain(
      encodeURIComponent("Offering posisi Mobile Developer")
    );

    const emailHref =
      screen.getByTestId("btn-send-email").getAttribute("href") ?? "";
    expect(
      emailHref.startsWith("https://mail.google.com/mail/?view=cm&fs=1")
    ).toBe(true);
    expect(emailHref).toContain("ahmadmuliasaputra1%40gmail.com");
    expect(emailHref).toContain("talent%40tokopedia.com");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    fireEvent.click(screen.getByTestId("btn-send-gmail-api"));
    await waitFor(() => {
      expect(screen.getByTestId("email-dispatch-status")).toHaveTextContent(
        "berhasil dikirim langsung ke Gmail"
      );
    });
    expect(fetchMock).toHaveBeenCalledWith(
      GMAIL_API_ENDPOINT,
      expect.any(Object)
    );
  });

  it("renders floating navbar with multi-page overlay links, dynamic project count, and persists language/theme", () => {
    renderWithShell(<HomePage />, "/");

    expect(screen.getByTestId("theme-container")).toHaveClass("bg-[#F4F3EF]");
    expect(screen.getByTestId("top-navbar")).toBeInTheDocument();
    expect(screen.getByTestId("brand-logo-link")).toHaveAttribute("href", "/");
    expect(screen.getByTestId("hero-section").className).toMatch(/pt-24|pt-28/);
    expect(document.body.textContent).not.toContain("//");
    expect(screen.getByTestId("navbar-scroll-progress")).toBeInTheDocument();

    const langToggle = screen.getByTestId("btn-lang-toggle");
    const themeToggle = screen.getByTestId("btn-theme-toggle");
    const cvButton = screen.getByTestId("btn-nav-cv");
    const menuButton = screen.getByTestId("btn-menu-toggle");

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("menu-overlay")).not.toBeInTheDocument();

    fireEvent.click(cvButton);
    expect(screen.getByTestId("ats-resume-modal")).toBeVisible();
    fireEvent.click(screen.getByTestId("btn-close-ats-cv"));
    expect(screen.queryByTestId("ats-resume-modal")).not.toBeInTheDocument();

    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    const overlay = screen.getByTestId("menu-overlay");
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveAttribute("data-open", "true");
    expect(overlay).toHaveAttribute("data-lenis-prevent");

    expect(screen.getByTestId("nav-link-work")).toHaveAttribute("href", "/work");
    expect(screen.getByTestId("nav-link-work")).toHaveTextContent(
      "5 proyek terpilih"
    );
    expect(screen.getByTestId("nav-link-capabilities")).toHaveAttribute(
      "href",
      "/capabilities"
    );
    expect(screen.getByTestId("nav-link-capabilities")).toHaveTextContent(
      "Lima hal yang saya bangun"
    );
    expect(screen.getByTestId("nav-link-experience")).toHaveAttribute(
      "href",
      "/experience"
    );
    expect(screen.getByTestId("nav-link-experience")).toHaveTextContent(
      "Pengalaman & pendidikan"
    );
    expect(screen.getByTestId("nav-link-contact")).toHaveAttribute(
      "href",
      "#contact"
    );
    expect(screen.getByTestId("nav-link-contact")).toHaveTextContent(
      "Terbuka untuk kolaborasi"
    );

    fireEvent.click(langToggle);
    expect(screen.getByTestId("nav-link-work")).toHaveTextContent(
      "5 shipped projects"
    );
    expect(screen.getByTestId("nav-link-capabilities")).toHaveTextContent(
      "Five things I build"
    );
    expect(screen.getByTestId("nav-link-experience")).toHaveTextContent(
      "Background & timeline"
    );
    expect(screen.getByTestId("nav-link-contact")).toHaveTextContent(
      "Open for roles & collaboration"
    );

    fireEvent.click(themeToggle);
    expect(screen.getByTestId("theme-container")).toHaveClass("bg-[#10110F]");
    expect(themeToggle).toHaveAttribute("data-theme-state", "dark");

    const stored = localStorage.getItem("cv_mullo_prefs_v2") ?? "";
    expect(stored).toContain('"theme":"dark"');
    expect(stored).toContain('"lang":"en"');

    fireEvent.click(screen.getByTestId("nav-link-work"));
    expect(screen.queryByTestId("menu-overlay")).not.toBeInTheDocument();
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuButton);
    expect(screen.getByTestId("menu-overlay")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("menu-overlay")).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();

    fireEvent.click(menuButton);
    fireEvent.click(screen.getByTestId("btn-overlay-cv"));
    expect(screen.queryByTestId("menu-overlay")).not.toBeInTheDocument();
    expect(screen.getByTestId("ats-resume-modal")).toBeVisible();
  });

  it("highlights active route in menu overlay and auto-closes when pathname changes", () => {
    setMockPathname("/work");
    const { rerender } = render(
      <PreferencesProvider>
        <SiteShell>
          <WorkPage />
        </SiteShell>
      </PreferencesProvider>
    );

    fireEvent.click(screen.getByTestId("btn-menu-toggle"));
    expect(screen.getByTestId("nav-link-work")).toHaveAttribute(
      "data-active",
      "true"
    );
    expect(screen.getByTestId("nav-link-capabilities")).toHaveAttribute(
      "data-active",
      "false"
    );

    setMockPathname("/experience");
    rerender(
      <PreferencesProvider>
        <SiteShell>
          <HomePage />
        </SiteShell>
      </PreferencesProvider>
    );
    expect(screen.queryByTestId("menu-overlay")).not.toBeInTheDocument();
    expect(screen.getByTestId("btn-menu-toggle")).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("omits custom cursor and full-page globe, adds data-lenis-prevent on modals, and skips Lenis on reduced motion", () => {
    const { unmount } = renderWithShell(<HomePage />, "/");

    expect(screen.queryByTestId("custom-cursor")).not.toBeInTheDocument();
    expect(screen.queryByTestId("meridian-globe-bg")).not.toBeInTheDocument();
    expect(screen.queryByTestId("neural-globe-bg")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("btn-nav-cv"));
    expect(screen.getByTestId("ats-resume-modal")).toHaveAttribute(
      "data-lenis-prevent"
    );
    fireEvent.click(screen.getByTestId("btn-close-ats-cv"));

    fireEvent.click(screen.getByTestId("btn-case-study-mfit-gym-tracker"));
    expect(screen.getByTestId("case-study-modal")).toHaveAttribute(
      "data-lenis-prevent"
    );
    fireEvent.click(screen.getByTestId("btn-close-modal"));

    fireEvent.click(screen.getByTestId("btn-menu-toggle"));
    expect(screen.getByTestId("menu-overlay")).toHaveAttribute(
      "data-lenis-prevent"
    );
    unmount();

    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: (query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    function Probe() {
      const { isActive } = useSmoothScroll();
      return <div data-testid="lenis-active-state">{String(isActive)}</div>;
    }

    render(
      <SmoothScrollProvider>
        <Probe />
      </SmoothScrollProvider>
    );
    expect(screen.getByTestId("lenis-active-state")).toHaveTextContent("false");
  });

  it("applies mobile 3D optimization below 768px", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 375,
    });

    renderWithShell(<HomePage />, "/");
    expect(screen.getByTestId("hero-keycap-scene")).toHaveAttribute(
      "data-mobile-optimized",
      "true"
    );

    act(() => {
      window.innerWidth = 1280;
      window.dispatchEvent(new Event("resize"));
    });
    expect(screen.getByTestId("hero-keycap-scene")).toHaveAttribute(
      "data-mobile-optimized",
      "false"
    );
  });

  it("portals menu overlay into document.body with z-index hierarchy and scrolls smoothly to #contact", async () => {
    const lenisScrollSpy = vi
      .spyOn(Lenis.prototype, "scrollTo")
      .mockImplementation(() => {});

    renderWithShell(<WorkPage />, "/work");

    const menuButton = screen.getByTestId("btn-menu-toggle");
    const topNavbar = screen.getByTestId("top-navbar");
    expect(topNavbar).toHaveClass("z-[70]");

    fireEvent.click(menuButton);
    const overlay = screen.getByTestId("menu-overlay");
    expect(overlay.parentElement).toBe(document.body);
    expect(overlay).toHaveClass("z-[60]");
    expect(overlay).toHaveClass("pointer-events-auto");

    const contactTarget = document.querySelector("#contact");
    expect(contactTarget).not.toBeNull();

    fireEvent.click(screen.getByTestId("nav-link-contact"));
    expect(screen.queryByTestId("menu-overlay")).not.toBeInTheDocument();
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await waitFor(() => {
      expect(lenisScrollSpy).toHaveBeenCalledWith(contactTarget, {
        offset: -72,
        force: true,
      });
    });

    fireEvent.click(screen.getByTestId("btn-nav-cv"));
    const cvModal = screen.getByTestId("ats-resume-modal");
    expect(cvModal.parentElement).toBe(document.body);
    expect(cvModal).toHaveClass("z-[80]");
  });
});

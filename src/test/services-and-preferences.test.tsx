import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { SmoothScrollProvider, useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  buildDirectWhatsAppUrl,
  customBanner,
  primaryPackages,
  scopeNotes,
} from "@/data/services";
import { GMAIL_API_ENDPOINT } from "@/utils/gmailService";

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

describe("Services, Contact, Preferences & Responsive UI Suite", () => {
  beforeEach(() => {
    localStorage.clear();
    resetDesktopEnvironment();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all 3 service tiers, updated references, custom banner, and scope notes across ID and EN", () => {
    render(<HomePage />);

    const grid = screen.getByTestId("primary-packages-grid");
    expect(grid).toHaveClass("grid-cols-1", "lg:grid-cols-3");
    expect(primaryPackages).toHaveLength(3);

    const middleCard = screen.getByTestId("service-card-web-app-si");
    expect(middleCard).toHaveAttribute("data-featured", "true");
    expect(middleCard).toHaveClass("border-2", "border-[#2563EB]");
    expect(screen.getByTestId("service-badge-web-app-si")).toHaveTextContent(
      "Paling Diminati"
    );
    expect(screen.getByTestId("service-card-landing-page")).toHaveAttribute(
      "data-featured",
      "false"
    );
    expect(screen.getByTestId("service-card-mobile-android")).toHaveAttribute(
      "data-featured",
      "false"
    );

    expect(screen.getByTestId("service-ref-landing-page")).toHaveTextContent(
      "Ref: Our Story & 3D Interactive Web"
    );
    expect(screen.getByTestId("service-ref-web-app-si")).toHaveTextContent(
      "Ref: Fact Check, Our Story & BEDULANG SuperApp"
    );
    expect(screen.getByTestId("service-ref-mobile-android")).toHaveTextContent(
      "Ref: MFit"
    );
    expect(screen.getByTestId("custom-banner-ref")).toHaveTextContent(
      "Ref: Marble GP & Fact Check"
    );

    const waPrefix = "https://wa.me/6282280113212?text=";
    for (const pkg of primaryPackages) {
      const card = screen.getByTestId(`service-card-${pkg.id}`);
      expect(screen.getByTestId(`service-title-${pkg.id}`)).toHaveTextContent(
        pkg.title.id
      );
      expect(screen.getByTestId(`service-price-${pkg.id}`)).toHaveTextContent(
        pkg.price.id
      );
      expect(
        screen.getByTestId(`service-duration-${pkg.id}`)
      ).toHaveTextContent(pkg.duration.id);
      expect(
        screen.getByTestId(`service-audience-${pkg.id}`)
      ).toHaveTextContent(pkg.audience.id);
      for (const benefit of pkg.benefits.id) {
        expect(card).toHaveTextContent(benefit);
      }
      const waButton = screen.getByTestId(`btn-whatsapp-service-${pkg.id}`);
      expect(waButton).toHaveAttribute(
        "href",
        `${waPrefix}${encodeURIComponent(pkg.whatsappMessage.id)}`
      );
      expect(waButton).toHaveAttribute("target", "_blank");
      expect(waButton).toHaveAttribute("rel", "noopener noreferrer");
    }

    expect(screen.getByTestId("custom-banner-title")).toHaveTextContent(
      customBanner.title.id
    );
    expect(screen.getByTestId("custom-banner-price")).toHaveTextContent(
      customBanner.price.id
    );
    expect(screen.getByTestId("custom-banner-description")).toHaveTextContent(
      customBanner.description.id
    );
    expect(screen.getByTestId("btn-whatsapp-custom-banner")).toHaveAttribute(
      "href",
      buildDirectWhatsAppUrl(customBanner.whatsappMessage.id)
    );
    expect(screen.getByTestId("services-scope-footnote")).toHaveTextContent(
      scopeNotes.id
    );

    fireEvent.click(screen.getByTestId("btn-lang-toggle"));
    expect(screen.getByTestId("service-badge-web-app-si")).toHaveTextContent(
      "Most Popular"
    );
    for (const pkg of primaryPackages) {
      expect(screen.getByTestId(`service-title-${pkg.id}`)).toHaveTextContent(
        pkg.title.en
      );
      expect(screen.getByTestId(`service-price-${pkg.id}`)).toHaveTextContent(
        pkg.price.en
      );
      expect(
        screen.getByTestId(`btn-whatsapp-service-${pkg.id}`)
      ).toHaveAttribute(
        "href",
        `${waPrefix}${encodeURIComponent(pkg.whatsappMessage.en)}`
      );
    }
    expect(screen.getByTestId("custom-banner-title")).toHaveTextContent(
      "Part-Time Collaboration & AI R&D"
    );
    expect(screen.getByTestId("btn-whatsapp-custom-banner")).toHaveAttribute(
      "href",
      buildDirectWhatsAppUrl(customBanner.whatsappMessage.en)
    );
    expect(screen.getByTestId("services-scope-footnote")).toHaveTextContent(
      scopeNotes.en
    );
  });

  it("handles service selection scroll, contact cards, WhatsApp/Gmail URLs, validation, and Gmail API dispatch", async () => {
    render(<HomePage />);

    const contactBlock = screen.getByTestId("contact-brief-block");
    expect(contactBlock).toHaveAttribute("id", "contact");
    const scrollIntoViewMock = vi.fn();
    contactBlock.scrollIntoView = scrollIntoViewMock;

    fireEvent.click(screen.getByTestId("btn-select-service-mobile-android"));
    const selectEl = screen.getByTestId(
      "select-service-type"
    ) as HTMLSelectElement;
    expect(selectEl.value).toBe("mobile-android");
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: "smooth" });

    fireEvent.click(screen.getByTestId("btn-email-custom-banner"));
    expect(selectEl.value).toBe(customBanner.id);

    expect(screen.getByTestId("contact-card-whatsapp")).toHaveTextContent(
      "082280113212"
    );
    expect(screen.getByTestId("contact-card-email")).toHaveTextContent(
      "ahmadmuliasaputra1@gmail.com"
    );
    expect(screen.getByTestId("contact-card-instagram")).toHaveAttribute(
      "href",
      "https://www.instagram.com/mullo._s/"
    );
    expect(screen.getByTestId("contact-card-github")).toHaveAttribute(
      "href",
      "https://github.com/Mulocoolbot"
    );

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

  it("initializes light theme, floating navbar, expressive menu overlay, and persists language/theme in localStorage", () => {
    render(<HomePage />);

    expect(screen.getByTestId("theme-container")).toHaveClass("bg-[#F4F3EF]");
    expect(screen.getByTestId("top-navbar")).toBeInTheDocument();
    expect(screen.getByTestId("hero-section").className).toMatch(/pt-24|pt-28/);
    expect(screen.queryByTestId("btn-settings-toggle")).toBeNull();
    expect(screen.queryByTestId("settings-popover-card")).toBeNull();
    expect(document.body.textContent).not.toContain("//");
    expect(screen.getByTestId("navbar-scroll-progress")).toBeInTheDocument();

    const langToggle = screen.getByTestId("btn-lang-toggle");
    const themeToggle = screen.getByTestId("btn-theme-toggle");
    const cvButton = screen.getByTestId("btn-nav-cv");
    const menuButton = screen.getByTestId("btn-menu-toggle");

    expect(langToggle).toHaveTextContent("ID");
    expect(langToggle).toHaveTextContent("EN");
    expect(screen.getByTestId("icon-sun")).toBeInTheDocument();
    expect(screen.getByTestId("icon-moon")).toBeInTheDocument();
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

    expect(screen.getByTestId("nav-link-work")).toHaveAttribute("href", "#projects");
    expect(screen.getByTestId("nav-link-work")).toHaveTextContent("5 proyek terpilih");
    expect(screen.getByTestId("nav-link-capabilities")).toHaveAttribute("href", "#experience");
    expect(screen.getByTestId("nav-link-capabilities")).toHaveTextContent("Lima hal yang saya bangun");
    expect(screen.getByTestId("nav-link-experience")).toHaveAttribute("href", "#timeline");
    expect(screen.getByTestId("nav-link-experience")).toHaveTextContent("Pengalaman & pendidikan");
    expect(screen.getByTestId("nav-link-contact")).toHaveAttribute("href", "#contact");
    expect(screen.getByTestId("nav-link-contact")).toHaveTextContent("Terbuka untuk kolaborasi");

    expect(overlay).toHaveTextContent("Bandar Lampung · WIB");
    expect(overlay).toHaveTextContent("ahmadmuliasaputra1@gmail.com");

    fireEvent.click(langToggle);
    expect(screen.getByTestId("status-badge")).toHaveTextContent(
      "Open for Part-time & Freelance"
    );
    expect(screen.getByTestId("nav-link-work")).toHaveTextContent("5 shipped projects");
    expect(screen.getByTestId("nav-link-capabilities")).toHaveTextContent("Five things I build");
    expect(screen.getByTestId("nav-link-experience")).toHaveTextContent("Background & timeline");
    expect(screen.getByTestId("nav-link-contact")).toHaveTextContent("Open for roles & collaboration");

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

  it("omits custom cursor and full-page globe, adds data-lenis-prevent on modals, and skips Lenis on reduced motion", () => {
    const { unmount } = render(<HomePage />);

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

    render(<HomePage />);
    expect(screen.getByTestId("card-3d-canvas")).toHaveAttribute(
      "data-mobile-optimized",
      "true"
    );

    act(() => {
      window.innerWidth = 1280;
      window.dispatchEvent(new Event("resize"));
    });
    expect(screen.getByTestId("card-3d-canvas")).toHaveAttribute(
      "data-mobile-optimized",
      "false"
    );
  });
});

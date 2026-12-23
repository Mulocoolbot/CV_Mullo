import { ExperienceSection } from "@/components/ExperienceSection";
import { HeroSection } from "@/components/HeroSection";
import { PortfolioSection } from "@/components/PortfolioSection";
import { ServicesAndContactSection } from "@/components/ServicesAndContactSection";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { TopNavbar } from "@/components/TopNavbar";
import { PreferencesProvider } from "@/hooks/usePreferences";

export default function HomePage() {
  return (
    <PreferencesProvider>
      <SmoothScrollProvider>
        <div className="bg-[#F4F3EF] dark:bg-[#10110F] relative min-h-screen w-full max-w-full overflow-x-hidden">
          <TopNavbar />
          <main
            id="main-content"
            className="relative z-10 bg-transparent w-full max-w-full overflow-x-hidden"
          >
            <HeroSection />
            <PortfolioSection />
            <ExperienceSection />
            <ServicesAndContactSection />
          </main>
        </div>
      </SmoothScrollProvider>
    </PreferencesProvider>
  );
}

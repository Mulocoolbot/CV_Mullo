import { ExperienceSection } from "@/components/ExperienceSection";
import { HeroSection } from "@/components/HeroSection";
import { PortfolioSection } from "@/components/PortfolioSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PortfolioSection variant="home" />
      <ExperienceSection />
    </>
  );
}

"use client";

import { CapabilitiesBlock } from "@/components/CapabilitiesBlock";
import { EditorialTimelineBlock } from "@/components/EditorialTimelineBlock";

export function ExperienceSection() {
  return (
    <section
      id="experience-section"
      data-testid="experience-section"
      className="scroll-mt-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pb-16 md:pb-24 overflow-x-clip"
    >
      <CapabilitiesBlock variant="home" />
      <EditorialTimelineBlock variant="home" />
    </section>
  );
}

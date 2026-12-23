import type { Metadata } from "next";
import { EditorialTimelineBlock } from "@/components/EditorialTimelineBlock";
import { SubpageHeader } from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Experience & Education | Ahmad Mulia Saputra",
  description:
    "Software engineering experience, organizational leadership, informatics education, and verified achievements of Ahmad Mulia Saputra.",
};

export default function ExperiencePage() {
  return (
    <>
      <SubpageHeader
        currentLabel={{
          id: "Pengalaman & Pendidikan",
          en: "Experience & Education",
        }}
      />
      <section className="w-full max-w-7xl mx-auto px-5 sm:px-8 pb-16 md:pb-24 overflow-x-clip">
        <EditorialTimelineBlock variant="full" />
      </section>
    </>
  );
}

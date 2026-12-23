import type { Metadata } from "next";
import { PortfolioSection } from "@/components/PortfolioSection";
import { SubpageHeader } from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Work & Projects | Ahmad Mulia Saputra",
  description:
    "Complete archive of web, interactive 3D, Kotlin Multiplatform mobile, and AI engineering projects by Ahmad Mulia Saputra.",
};

export default function WorkPage() {
  return (
    <>
      <SubpageHeader
        currentLabel={{ id: "Karya & Proyek", en: "Work & Projects" }}
      />
      <PortfolioSection variant="archive" />
    </>
  );
}

import type { Metadata } from "next";
import { CapabilitiesBlock } from "@/components/CapabilitiesBlock";
import { SubpageHeader } from "@/components/SubpageHeader";

export const metadata: Metadata = {
  title: "Capabilities & Stack | Ahmad Mulia Saputra",
  description:
    "Five core engineering disciplines and full technical stack spanning full-stack web, 3D graphics, mobile, and practical AI.",
};

export default function CapabilitiesPage() {
  return (
    <>
      <SubpageHeader
        currentLabel={{ id: "Kapabilitas & Stack", en: "Capabilities & Stack" }}
      />
      <section className="w-full max-w-7xl mx-auto px-5 sm:px-8 pb-16 md:pb-24 overflow-x-clip">
        <CapabilitiesBlock variant="full" />
      </section>
    </>
  );
}

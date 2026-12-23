"use client";

import type { ReactNode } from "react";
import { ContactFooterSection } from "@/components/ContactFooterSection";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { TopNavbar } from "@/components/TopNavbar";

interface SiteShellProps {
  children: ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  return (
    <SmoothScrollProvider>
      <div className="bg-[#F4F3EF] dark:bg-[#10110F] relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden">
        <TopNavbar />
        <main
          id="main-content"
          className="relative z-10 flex-1 bg-transparent w-full max-w-full overflow-x-hidden"
        >
          {children}
        </main>
        <ContactFooterSection />
      </div>
    </SmoothScrollProvider>
  );
}

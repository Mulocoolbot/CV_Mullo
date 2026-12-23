import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { PreferencesProvider } from "@/hooks/usePreferences";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ahmad Mulia Saputra | Web & Mobile Apps Developer",
  description:
    "Official Web CV, Interactive 3D Portfolio, and Freelance Software Engineering Hub of Ahmad Mulia Saputra — Web, Mobile Apps, and Full Stack Developer.",
  openGraph: {
    title: "Ahmad Mulia Saputra | Web & Mobile Apps Developer",
    description:
      "Web Developer, Mobile Apps Developer & Full Stack Developer based in Bandar Lampung, Indonesia.",
    siteName: "Ahmad Mulia Saputra | Web & Mobile Apps Developer",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="light"
      data-accent="blue"
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <PreferencesProvider>
          <SiteShell>{children}</SiteShell>
        </PreferencesProvider>
      </body>
    </html>
  );
}

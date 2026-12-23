import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Sora } from "next/font/google";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/MotionProvider";
import { profile } from "@/data/profile";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], weight: ["200", "300", "400", "600"], variable: "--font-sora" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-mono" });

const title = `${profile.name}, full stack developer`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description: profile.tagline,
  alternates: { canonical: "/" },
  icons: { icon: "/photo.jpg" },
  openGraph: { title, description: profile.tagline, url: "/", images: ["/photo.jpg"] },
};

export const viewport: Viewport = { themeColor: "#010305" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${mono.variable}`} data-scroll-behavior="smooth">
      <body>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

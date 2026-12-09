import type { Metadata } from "next";
import { IBM_Plex_Sans, DM_Mono, Fraunces } from "next/font/google";
import { Navbar } from "@/components/ui/Navbar";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const dmMono = DM_Mono({
  variable: "--font-label",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const fraunces = Fraunces({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Career Forge — AI-Powered Career Roadmaps",
  description:
    "Build personalized, research-backed career roadmaps with an AI companion that researches like a human.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${ibmPlexSans.variable} ${dmMono.variable} ${fraunces.variable} antialiased bg-bg-primary text-text-primary`}
      >
        <Navbar />
        {children}
      </body>
    </html>
  );
}

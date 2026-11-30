import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Toaster from "@/components/Toaster";
import CiteLayer from "@/components/CiteLayer";
import StudioDrawer, { StudioButton } from "@/components/StudioDrawer";
import { StudioProvider } from "@/lib/studio";
import { BenchProvider } from "@/lib/bench";

export const metadata: Metadata = {
  title: { default: "Best in Class · A civil medium", template: "%s · Best in Class" },
  description: "A civil medium: a free living library and thinking studio. Effort over attention.",
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: "Best in Class" }] } },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-mode="quiet" suppressHydrationWarning>
      <head>
        {/* Quiet | Vibrant: set before the page draws, so it never flickers. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var m=localStorage.getItem('bic-mode');if(m==='vibrant'||m==='quiet')document.documentElement.dataset.mode=m}catch(e){}" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400&display=swap" />
      </head>
      <body>
        <BenchProvider>
        <StudioProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
          <CiteLayer />
          <StudioButton />
          <StudioDrawer />
          <Toaster />
        </StudioProvider>
        </BenchProvider>
      </body>
    </html>
  );
}

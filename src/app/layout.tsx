import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Welcome from "@/components/Welcome";
import VisitCounter from "@/components/VisitCounter";
import Footer from "@/components/Footer";
import Toaster from "@/components/Toaster";
import CiteLayer from "@/components/CiteLayer";
import StudioDrawer, { StudioButton } from "@/components/StudioDrawer";
import { StudioProvider } from "@/lib/studio";
import { BenchProvider } from "@/lib/bench";
import NotOnCm from "@/components/NotOnCm";

export const metadata: Metadata = {
  title: { default: "Best in Class · A civil medium", template: "%s · Best in Class" },
  description: "A civil medium: a free living library and thinking studio. Effort over attention.",
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  openGraph: { siteName: "Best in Class", type: "website", locale: "en_GB", description: "A civil medium: a free living library and thinking studio. Effort over attention." },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "Best in Class", statusBarStyle: "default" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#F8F7F4" };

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
            <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-ink focus:px-4 focus:py-3 focus:text-sm focus:text-paper">Skip to content</a>
            <NotOnCm><Header /></NotOnCm>
            <div id="content" tabIndex={-1} className="flex-1 outline-none">{children}</div>
            <NotOnCm><Footer /></NotOnCm>
          </div>
          <NotOnCm>
            <CiteLayer />
            <StudioButton />
            <StudioDrawer />
            <Welcome />
          </NotOnCm>
          <Toaster />
          <VisitCounter />
        </StudioProvider>
        </BenchProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";

import "./globals.css";

import { getNavigation, getSettings } from "@/lib/sanity/content";
import LazyMotionProvider from "@/lib/framer/LazyMotionProvider";

import SkipLink from "@/components/UI/SkipLink.component";
import Header from "@/components/Layout/Header.component";
import Footer from "@/components/Layout/Footer.component";
import StructuredData from "@/components/Layout/StructuredData.component";
import ErrorBoundary from "@/components/ErrorBoundary/ErrorBoundary.component";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap", // Prevent invisible text during font load (improves FCP)
  preload: true, // Preload font to reduce request chain
});

export const metadata: Metadata = {
  title: "Forside - Dfweb",
  description: "Daniel Fjeldstad | Frontend Web Utvikler | Portefølje",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [navigation, settings] = await Promise.all([
    getNavigation(),
    getSettings(),
  ]);

  const footerCopyrightText = settings?.footerCopyrightText;

  return (
    <html lang="nb">
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover"
        />

        <link
          rel="preconnect"
          href="https://cdn.sanity.io"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />

        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/logo.png" />

        <meta property="og:title" content="Daniel Fjeldstad" />
        <meta name="author" content="Daniel Fjeldstad" />
        <meta property="og:locale" content="nb_NO" />
        <meta
          property="og:description"
          content="Daniel Fjeldstad | Frontend Web Utvikler | Portefølje"
        />

        <meta property="og:url" content="https://www.dfweb.no/" />
        <meta property="og:site_name" content="dfweb.no" />
        <meta name="theme-color" content="#0b1120" />
      </head>

      <body
        className={`flex flex-col min-h-screen bg-slate-900 leading-relaxed text-slate-300/[0.9] antialiased ${jetbrainsMono.className}`}
      >
        <StructuredData />
        <LazyMotionProvider>
          <SkipLink />
          <ErrorBoundary>
            <div className="grow flex flex-col">
              <Header navigation={navigation} />
              <SpeedInsights />
              {/* Everything except the header; the mobile menu makes it inert while open */}
              <div id="page-body" className="grow flex flex-col">
                {/* Skip link target; tabIndex lets it receive focus */}
                <div
                  id="main-content"
                  tabIndex={-1}
                  className="grow outline-none!"
                >
                  {children}
                </div>
                <Footer
                  footerCopyrightText={
                    footerCopyrightText ?? "Copyright Daniel Fjeldstad"
                  }
                />
              </div>
            </div>
          </ErrorBoundary>
        </LazyMotionProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display, Playfair } from "next/font/google";
import "./globals.css";
import "./watermark-overrides.css";
import "./consultancy/consultancy.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import CookieConsentBanner from "./components/CookieConsentBanner";
import GoogleAnalytics from "./components/GoogleAnalytics";
import ViewTransitionSync from "./components/ViewTransitionSync";
import StampPreloader from "./components/StampPreloader";
import InkPageTransition from "./components/InkPageTransition";
import RubberBandShell from "./components/RubberBandShell";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";
import { ConsentProvider } from "./context/ConsentContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import { SITE_URL } from "./lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const playfairOptical = Playfair({
  variable: "--font-playfair-optical",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "wdth"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Art Masons | Strategic Art Consultancy & Museum-Quality Art",
  description:
    "Art Masons® is an international art consultancy pioneering Strategic Art Integration™ alongside museum-quality, hand-painted oil painting reproductions on 100% linen canvas.",
  keywords:
    "strategic art consultancy, strategic art integration, art advisory, research library, oil paintings, hand-painted art, museum quality art, famous paintings",
  authors: [{ name: "Art Masons" }],
  openGraph: {
    title: "Art Masons | Strategic Art Consultancy & Museum-Quality Art",
    description:
      "Evidence-led Strategic Art Integration™ consultancy and museum-quality hand-painted artworks on 100% linen canvas.",
    type: "website",
    locale: "en_US",
    siteName: "Art Masons",
  },
  twitter: {
    card: "summary_large_image",
    title: "Art Masons | Strategic Art Consultancy & Museum-Quality Art",
    description:
      "Evidence-led Strategic Art Integration™ consultancy and hand-painted artworks on 100% linen canvas.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: '/artmasons_logo.webp',
    apple: '/artmasons_logo.webp',
    shortcut: '/artmasons_logo.webp',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${playfairOptical.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
        <style>{`:root::-webkit-scrollbar,html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}@supports not selector(::-webkit-scrollbar){:root,html,body,*{scrollbar-width:none!important}}`}</style>
      </head>
      <body className="antialiased">
        <ErrorBoundary>
          <ConsentProvider>
            <GoogleAnalytics />
            <ViewTransitionSync />
            <InkPageTransition />
            <StampPreloader />
            <ToastProvider>
              <CurrencyProvider>
                <CartProvider>
                  <RubberBandShell>
                    <Header />
                    {children}
                    <Footer />
                  </RubberBandShell>
                  <BackToTop />
                  <CookieConsentBanner />
                </CartProvider>
              </CurrencyProvider>
            </ToastProvider>
          </ConsentProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}

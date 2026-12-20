import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/layout/Cursor";
import Navbar from "@/components/layout/Navbar";
import Preloader from "@/components/layout/Preloader";
import ScrollProgress from "@/components/layout/ScrollProgress";
import TransitionProvider from "@/components/layout/TransitionProvider";
import { LenisProvider } from "@/context/LenisContext";
import { PRELOADER, SITE } from "@/lib/constants";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.defaultTitle, template: SITE.titleTemplate },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.defaultTitle,
    description: SITE.description,
    images: [{ url: SITE.ogImage }],
  },
  twitter: { card: "summary_large_image", title: SITE.defaultTitle, description: SITE.description },
};

export const viewport = { themeColor: "#f9f8f5" };

/**
 * Runs before first paint. The intro only plays on the first home-page visit
 * of a session; everywhere else the preloader is hidden before it can flash.
 */
const preloaderGuard = `try{if(location.pathname!=="/"||sessionStorage.getItem("${PRELOADER.storageKey}")){document.documentElement.setAttribute("${PRELOADER.skipAttribute}","")}}catch(e){document.documentElement.setAttribute("${PRELOADER.skipAttribute}","")}`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloaderGuard }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <LenisProvider>
          <TransitionProvider>
            <Preloader />
            <Cursor />
            <ScrollProgress />
            <Navbar />
            {children}
          </TransitionProvider>
        </LenisProvider>
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}

import Navbar from "@/components/layout/Navbar";
import Cursor from "@/components/layout/Cursor";
import ScrollProgress from "@/components/layout/ScrollProgress";
import SmoothScroller from "@/components/SmoothScroller";
import { TransitionProvider } from "@/context/TransitionContext";
import { site } from "@/data/navigation";
import "./globals.css";

import { Inter, JetBrains_Mono, Cormorant_Garamond } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Swaraj Singh",
    "fashion film",
    "photography",
    "motion design",
    "art direction",
    "portfolio",
  ],
  authors: [{ name: site.name }],
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description: site.description,
    images: [
      {
        url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80",
        width: 1200,
        height: 630,
        alt: `${site.name} — selected work`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f9f8f5",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <TransitionProvider>
          <SmoothScroller>
            <ScrollProgress />
            <Navbar />
            <Cursor />
            {/* Film grain — static, above content, below chrome */}
            <div aria-hidden="true" className="grain-overlay pointer-events-none fixed inset-0 z-[45]" />
            {children}
          </SmoothScroller>
        </TransitionProvider>
      </body>
    </html>
  );
}
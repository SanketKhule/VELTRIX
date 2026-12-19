import Head from "next/head";
import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Manrope,
  Space_Grotesk,
} from "next/font/google";
import { Providers } from "@/components/providers";
import { siteConfig } from "@/lib/site";
import { ogImage } from "@/lib/seo";
import { verificationMeta } from "@/lib/seo-config";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
  display: "swap",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const verification = verificationMeta();

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.brand,
  title: {
    default: `${siteConfig.brand} | ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.brand}`,
  },
  description: siteConfig.description,
  keywords: [
    "VELTRIX",
    "Veltrix Technologies",
    "Sanket Khule",
    "website developer Chhatrapati Sambhajinagar",
    "website developer Aurangabad",
    "web design Aurangabad",
    "web development company Chhatrapati Sambhajinagar",
    "e-commerce development Aurangabad",
    "shop website development",
    "café website development",
    "mobile app development Aurangabad",
    "custom software development Aurangabad",
    "full stack developer Aurangabad",
    "Next.js developer India",
  ],
  authors: [{ name: siteConfig.founder }],
  creator: siteConfig.companyName,
  publisher: siteConfig.companyName,
  category: "technology",
  ...(verification ? { verification } : {}),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.url,
    siteName: siteConfig.brand,
    title: `${siteConfig.brand} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brand} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#101412" },
    { media: "(prefers-color-scheme: light)", color: "#F4F3EB" },
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${manrope.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-background text-foreground">
        <Providers>
          <a
            href="#main-content"
            className="sr-only z-[100] rounded-full bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          {children}
          <div className="grain" aria-hidden="true" />
        </Providers>
        <Head>
          {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && process.env.NEXT_PUBLIC_GA_AUTH_DOMAIN && (
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer=gtag;arguments.push(arguments);}
                  gtag('js', new Date());

                  gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
                `,
              }}
            />
          )}
          {process.env.NEXT_PUBLIC_CLARITY_SITE_ID && (
            <script
              async
              src={`https://clarity.microsoft.com/tag.js?id=${process.env.NEXT_PUBLIC_CLARITY_SITE_ID}`}
              dangerouslySetInnerHTML={{ __html: "" }}
            />
          )}
        </Head>
      </body>
    </html>
  );
}

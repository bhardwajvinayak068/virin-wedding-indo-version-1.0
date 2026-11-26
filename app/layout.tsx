import type { Metadata, Viewport } from "next";
import { Playfair_Display, Jost, Rozha_One, Tiro_Devanagari_Hindi } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";

// Both are variable fonts: one file per style covers every weight,
// so semibold/bold text renders true instead of browser-faked.
const display = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const body = Jost({
  subsets: ["latin"],
  variable: "--font-body",
});

const rozha = Rozha_One({
  subsets: ["devanagari", "latin"],
  weight: ["400"],
  variable: "--font-rozha",
});

// Calligraphic italic used only for the large Hindi day numerals in the timeline.
// Decorative, so it is not preloaded and never blocks first paint.
const tiro = Tiro_Devanagari_Hindi({
  subsets: ["devanagari"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-tiro",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://virin-wedding-indo-version-1-0.vercel.app"),
  title: "Shubh Vivah | Vinayak & Ririn — 16th January 2027",
  description:
    "Royal Wedding Invitation of Vinayak & Ririn. Solemnized by sacred Vedic traditions at Mahi Resort, Patti, Punjab. ॥ श्री गणेशाय नमः ॥ Click to open our wedding patrika.",
  keywords: [
    "Vinayak & Ririn Wedding",
    "Shubh Vivah",
    "Royal Indian Wedding Invitation",
    "Mahi Resort Patti Punjab",
    "Vedic Wedding",
    "16 January 2027",
  ],
  authors: [{ name: "Vinayak & Ririn" }],
  openGraph: {
    title: "Shubh Vivah | Vinayak & Ririn — 16th January 2027",
    description:
      "Together with their families, joyfully request the honour of your royal presence at Mahi Resort, Patti, Punjab (13th – 16th Jan 2027). ॥ श्री गणेशाय नमः ॥",
    url: "https://virin-wedding-indo-version-1-0.vercel.app",
    siteName: "Vinayak & Ririn Royal Wedding",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/og-preview.jpg",
        width: 1200,
        height: 630,
        alt: "Vinayak & Ririn Royal Wedding Invitation",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shubh Vivah | Vinayak & Ririn — 16th January 2027",
    description:
      "Witness the royal union of Vinayak & Ririn at Mahi Resort, Patti, Punjab (13th – 16th Jan 2027).",
    images: ["/images/og-preview.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${rozha.variable} ${tiro.variable}`}>
      <head>
        {/* With scripting off, skip the envelope and show every section. */}
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              "<style>[data-gateway],[data-preloader]{display:none!important}main{max-height:none!important;overflow-y:visible!important}[style*='opacity:0']{opacity:1!important;transform:none!important}</style>",
          }}
        />
      </head>
      <body className="font-body bg-paper text-ink antialiased selection:bg-amber-200 selection:text-amber-950">
        <MotionConfig reducedMotion="user">
          {children}
        </MotionConfig>
      </body>
    </html>
  );
}

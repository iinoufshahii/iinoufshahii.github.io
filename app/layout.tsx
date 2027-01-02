import type { Metadata } from "next";
import { Anton, Geist, Geist_Mono, Instrument_Serif, JetBrains_Mono, Pirata_One, Reenie_Beanie, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Creative-mode display and typewriter faces. Not preloaded: the page opens in Developer mode,
// so these only download once Creative mode is shown.
const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"], preload: false });
const spaceMono = Space_Mono({ variable: "--font-space-mono", weight: ["400", "700"], subsets: ["latin"], preload: false });

// Handwriting and blackletter for the notebook in the flight between the two sides
const reenie = Reenie_Beanie({ variable: "--font-reenie", weight: "400", subsets: ["latin"], preload: false });
const pirata = Pirata_One({ variable: "--font-pirata", weight: "400", subsets: ["latin"], preload: false });

// Developer-mode display and code faces
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", weight: "400", style: ["normal", "italic"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Nouf Salar Dade Shah | AI & GenAI Engineer",
  description:
    "Portfolio of Nouf Salar Dade Shah — CS Graduate specializing in Cloud Computing, Generative AI, and Mobile Development. Oracle Certified AI Professional.",
  keywords: [
    "Nouf Salar Dade Shah",
    "Generative AI Engineer",
    "AI Engineer",
    "Cloud Engineer",
    "AI Developer",
    "Flutter Developer",
    "Oracle Certified",
    "Portfolio",
  ],
  openGraph: {
    title: "Nouf Salar Dade Shah | AI & GenAI Engineer",
    description:
      "CS Graduate specializing in Cloud Computing, Generative AI, and Mobile Development.",
    type: "website",
  },
};

// Runs before the first paint, so a Creative link never flashes the Developer splash (see FlightSplash).
const START = `try{if(new URLSearchParams(location.search).get("mode")==="creative"){var s;try{s=sessionStorage.getItem("nouf:flight-seen")}catch(e){}var d=document.documentElement.dataset;d.link="creative";d.start=s||matchMedia("(prefers-reduced-motion: reduce)").matches?"creative":"fly"}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning // the script below adds data-start and data-link
      className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} ${spaceMono.variable} ${reenie.variable} ${pirata.variable} ${grotesk.variable} ${jetbrains.variable} ${serif.variable} antialiased`}
    >
      <body className="min-h-screen bg-[#050508] text-slate-100">
        <script dangerouslySetInnerHTML={{ __html: START }} />
        {children}
      </body>
    </html>
  );
}

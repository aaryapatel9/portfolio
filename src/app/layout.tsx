import type { Metadata } from "next";
import { Archivo, Bungee, Manrope, IBM_Plex_Mono } from "next/font/google";

import TargetCursor from "@/components/ui/target-cursor";
import { ChatTransition } from "@/components/ui/intro";
import { portfolio } from "@/data/portfolio";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const bungee = Bungee({
  weight: "400",
  variable: "--font-bungee",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: "500",
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  display: "swap",
});

const { personal, toolkit } = portfolio;

const title = `${personal.name} — ${personal.title}`;
const description = personal.summary;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  keywords: [
    "Aarya Patel",
    "AI/ML Engineer",
    "Machine Learning Engineer",
    "AI Engineer",
    "Deep Learning",
    "NLP",
    "LLMs",
    "RAG",
    "PyTorch",
    "Portfolio",
  ],
  authors: [{ name: personal.name, url: siteUrl }],
  creator: personal.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: title,
    title,
    description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

const university = portfolio.education.record.title.split("—").pop()?.trim() ?? "Nirma University";

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personal.name,
  jobTitle: personal.title,
  description: personal.summary,
  email: `mailto:${personal.email}`,
  url: siteUrl,
  address: {
    "@type": "PostalAddress",
    addressCountry: personal.location,
  },
  sameAs: [personal.github, personal.linkedin, personal.leetcodeUrl],
  knowsAbout: toolkit.flatMap((group) => group.items),
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: university,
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
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${bungee.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          (() => {
            let theme;
            try { theme = localStorage.getItem("portfolio-theme"); } catch {}
            document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
          })();
        ` }} />
        <noscript>
          {/* Reveal wrappers start transparent until hydrated — keep content visible without JS. */}
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <ChatTransition />
        {children}
        {/* Locks onto every <button> and every link-shaped CTA marked data-cursor="corners". */}
        {/* spinDuration={0}: reticle stays upright, no idle rotation. */}
        <TargetCursor targetSelector='button, [data-cursor="corners"]' spinDuration={0} />
      </body>
    </html>
  );
}


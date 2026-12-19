import type { Metadata } from "next";
import "./globals.css";
import "./exhibition.css";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { profile, siteURL } from "@/content/atlas";

export const metadata: Metadata = {
  metadataBase: siteURL ?? new URL("http://localhost:" + (process.env.PORT || 3000)),
  title: {
    default: "Mitul Rishi — Software Engineering & Machine Learning",
    template: "%s | Mitul Rishi",
  },
  description:
    "Mitul Rishi, Computer Science student at IIIT Kota and former GeoAI intern at Suhora. Explore my machine learning, payment systems and flood mapping projects.",
  twitter: { card: "summary_large_image" },
};
const schema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Mitul Rishi",
  url: siteURL?.href,
  sameAs: [profile.github, profile.linkedin, profile.codechef, profile.leetcode],
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Indian Institute of Information Technology Kota",
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.theme==='dark')document.documentElement.classList.add('dark')}catch{}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </head>
      <body id="top">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}

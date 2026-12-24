import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
// SVG country flags -- most desktop browsers (Windows Chrome/Edge especially)
// have no flag glyphs in their emoji font and silently fall back to plain
// two-letter text instead of an actual flag, so we render real flags via
// this package instead of relying on the 🇹🇭-style emoji everywhere.
import "flag-icons/css/flag-icons.min.css";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { AuthProvider } from "@/lib/auth/AuthProvider";
import { Analytics } from "@/components/common/Analytics";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

const freesentation = localFont({
  src: "./fonts/Freesentation-7Bold.ttf",
  variable: "--font-heading",
  weight: "700",
});

const scDream = localFont({
  src: "./fonts/SCDream5.otf",
  variable: "--font-scdream",
  weight: "500",
});

const SITE_URL = (process.env.SITE_URL || "https://gupgupkorea.com").replace(/\/$/, "");

const SITE_DESCRIPTION =
  "줍줍(Gup Gup Korea)은 한국에 사는 외국인을 위한 커뮤니티예요. 한국 생활 정보, 룸메이트, 중고거래, 한국 대학교, 뉴스를 함께 나눠요. " +
  "Gup Gup Korea is a community for foreigners living in Korea: life in Korea tips, roommates, marketplace, universities and news.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Gup Gup Korea (줍줍) - 한국 거주 외국인 커뮤니티 | Community for foreigners in Korea",
    // Board and post pages put their own title in front of this.
    template: "%s | Gup Gup Korea (줍줍)",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Gup Gup Korea",
  keywords: [
    "Gup Gup Korea",
    "GupGup",
    "gupgupkorea",
    "줍줍",
    "줍줍코리아",
    "한국 거주 외국인 커뮤니티",
    "foreigners in Korea",
    "life in Korea",
    "Korea community",
  ],
  openGraph: {
    type: "website",
    siteName: "Gup Gup Korea (줍줍)",
    title: "Gup Gup Korea (줍줍) - 한국 거주 외국인 커뮤니티",
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "ko_KR",
    images: ["/gupgup-app-icon-1024.png"],
  },
};

// Tells Google the site's name (and other names people search for), so it can
// show "Gup Gup Korea" as the site name and match searches like "줍줍코리아".
const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Gup Gup Korea",
  alternateName: ["줍줍", "줍줍코리아", "Gup Gup", "GupGup Korea", "gupgupkorea"],
  url: `${SITE_URL}/`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${notoSansKr.variable} ${freesentation.variable} ${scDream.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
        />
        <Analytics />
        <LanguageProvider>
          <AuthProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { GA_ID } from "@/lib/analytics";

// Pages whose address can carry a login code, or that only staff use. Analytics
// starts on the next page instead, so those addresses are never sent.
const SKIP = /^\/(auth|reset-password|admin)(\/|$)/;

// The privacy policy that discloses analytics takes effect on this date (Korea
// time). Checked in the browser because pages are prerendered at build time.
const START = Date.parse("2027-01-23T00:00:00+09:00");

// Page changes inside the site are counted by GA's own "page changes based on
// browser history events" setting (on by default). ignore_referrer keeps the
// original source (TikTok, Facebook...) when someone returns from Google login.
const INIT = `
if (Date.now() >= ${START} && !/[?&](code|token_hash)=/.test(location.search)) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date());
  gtag("config", "${GA_ID}", {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ignore_referrer: /^https:\\/\\/(accounts\\.google\\.|[^/]+\\.supabase\\.co)/.test(document.referrer)
  });
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=${GA_ID}";
  document.head.appendChild(s);
}`;

export function Analytics() {
  const pathname = usePathname();
  if (!GA_ID || SKIP.test(pathname)) return null;
  return (
    <Script id="ga4" strategy="afterInteractive">
      {INIT}
    </Script>
  );
}

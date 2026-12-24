// Google refuses to sign people in inside the browser that apps like TikTok or
// Facebook open for links ("403: disallowed_useragent"). There is no feature to
// query for this, so the user agent is the only signal.
const APPS = [
  ["tiktok", /musical_ly|BytedanceWebview|TikTok|trill_/i],
  ["instagram", /Instagram/i],
  ["facebook", /FBAN|FBAV|FB_IAB/],
  ["kakaotalk", /KAKAOTALK/i],
  ["line", /\bLine\/\d/i],
  ["zalo", /Zalo/i],
  // Any other Android app that shows the page in a WebView.
  ["other", /Android.*; wv\)/],
];

/** Name of the app whose built-in browser this is, or null for a normal browser. */
export function detectInAppBrowser(userAgent) {
  return APPS.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? null;
}

/** Login link to continue in a real browser. The utm tags keep the visit's source. */
export function externalLoginUrl(origin, app) {
  return `${origin}/login?utm_source=${app}&utm_medium=social&utm_campaign=open_in_browser`;
}

/** Link that makes the app hand `url` to the phone's browser, or null if it has none. */
export function openInBrowserHref(url, app, userAgent) {
  if (app === "kakaotalk") return `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
  if (app === "line") return `${url}&openExternalBrowser=1`;
  if (/Android/i.test(userAgent)) {
    const { protocol, host, pathname, search } = new URL(url);
    return `intent://${host}${pathname}${search}#Intent;scheme=${protocol.slice(0, -1)};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
  }
  return null;
}

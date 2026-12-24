import {
  detectInAppBrowser as detectInAppBrowserJs,
  externalLoginUrl as externalLoginUrlJs,
  openInBrowserHref as openInBrowserHrefJs,
} from "./inAppBrowser.mjs";

export type InAppBrowser =
  | "tiktok"
  | "instagram"
  | "facebook"
  | "kakaotalk"
  | "line"
  | "zalo"
  | "other";

export const detectInAppBrowser = detectInAppBrowserJs as (userAgent: string) => InAppBrowser | null;
export const externalLoginUrl = externalLoginUrlJs as (origin: string, app: InAppBrowser) => string;
export const openInBrowserHref = openInBrowserHrefJs as (
  url: string,
  app: InAppBrowser,
  userAgent: string,
) => string | null;

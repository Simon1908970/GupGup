// Google Analytics 4. Off until NEXT_PUBLIC_GA_ID is set at build time.
const rawId = process.env.NEXT_PUBLIC_GA_ID ?? "";
export const GA_ID = /^G-[A-Z0-9]+$/.test(rawId) ? rawId : null;

type Gtag = (command: "event", name: string, params?: Record<string, string>) => void;

/** Sends an event; does nothing when analytics is off or blocked. Never pass personal data. */
export function trackEvent(name: string, params?: Record<string, string>) {
  (window as Window & { gtag?: Gtag }).gtag?.("event", name, params);
}

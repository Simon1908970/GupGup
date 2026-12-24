"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { trackEvent } from "@/lib/analytics";
import { externalLoginUrl, openInBrowserHref, type InAppBrowser } from "@/lib/inAppBrowser";

/** Shown instead of the Google button inside TikTok, Facebook and similar apps. */
export function InAppBrowserNotice({ app }: { app: InAppBrowser }) {
  const { t } = useLanguage();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const url = externalLoginUrl(window.location.origin, app);
  const openHref = openInBrowserHref(url, app, navigator.userAgent);

  async function handleCopy() {
    trackEvent("inapp_copy_link", { app });
    try {
      await navigator.clipboard.writeText(url);
      setCopyState("copied");
    } catch {
      // Some in-app browsers block the clipboard: show the link to copy by hand.
      setCopyState("failed");
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-[var(--color-brand-red)] p-4">
      <div>
        <p className="text-sm font-semibold">{t("inapp.title")}</p>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">{t("inapp.body")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {openHref && (
          <a
            href={openHref}
            onClick={() => trackEvent("inapp_open_browser", { app })}
            className="flex min-h-11 flex-1 items-center justify-center rounded-md bg-[var(--color-brand-red)] px-3 py-2 text-center text-sm font-semibold text-white active:opacity-80"
          >
            {t("inapp.open")}
          </a>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-11 flex-1 rounded-md border border-[var(--color-border-gray)] px-3 py-2 text-sm font-medium active:bg-[var(--color-border-gray-light)]"
        >
          {t("inapp.copy")}
        </button>
      </div>
      <p role="status" className="text-xs leading-5 text-[var(--color-text-muted)]">
        {copyState === "copied" ? t("inapp.copied") : t("inapp.menuHint")}
      </p>
      {copyState === "failed" && (
        <p className="select-all break-all rounded-md bg-[var(--color-border-gray-light)] p-2 text-xs">{url}</p>
      )}
    </div>
  );
}

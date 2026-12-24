"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

// Chat screens are sized to fill the viewport, so a footer would push their
// input box out of view; admin pages are staff-only.
const HIDDEN = /^\/(admin(\/|$)|messages\/.|inquiries\/.)/;

const LINK = "flex min-h-11 items-center px-3 hover:underline active:underline";

export function SiteFooter() {
  const pathname = usePathname();
  const { t } = useLanguage();
  if (HIDDEN.test(pathname)) return null;

  return (
    <footer className="mt-8 border-t border-[var(--color-border-gray-light)] pb-[env(safe-area-inset-bottom)]">
      <nav className="mx-auto flex max-w-6xl flex-wrap justify-center px-4 py-2 text-xs text-[var(--color-text-muted)]">
        <Link href="/privacy" className={LINK + " text-[var(--foreground)]"}>
          {t("footer.privacy")}
        </Link>
        <Link href="/terms" className={LINK}>
          {t("footer.terms")}
        </Link>
      </nav>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { AuthTabs } from "@/components/auth/AuthTabs";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { FacebookIcon } from "@/components/auth/FacebookIcon";
import { InAppBrowserNotice } from "@/components/auth/InAppBrowserNotice";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useInAppBrowser } from "@/lib/hooks/useInAppBrowser";
import { getErrorMessage } from "@/lib/utils";

// Facebook login is hidden until the Meta app can be published (Meta requires
// business verification for that). Set to true to show the button again.
const SHOW_FACEBOOK_LOGIN = false;

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageInner />
    </Suspense>
  );
}

function LoginPageInner() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const inAppBrowser = useInAppBrowser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleOAuth(provider: "google" | "facebook") {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      // OAuth finishes in the browser (/auth/complete), not the /auth/callback
      // route: the session cookies are too large to send back as response
      // headers through Hostinger's proxy (it answers HTTP 500).
      options: { redirectTo: `${window.location.origin}/auth/complete` },
    });
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) throw signInError;
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-10">
      <AuthTabs active="login" />

      {searchParams.get("withdrawn") && (
        <p className="rounded-md bg-[var(--color-border-gray-light)] px-3 py-2 text-xs text-[var(--color-brand-red)]">
          {t("auth.withdrawnAccountError")}
        </p>
      )}

      {searchParams.get("emailLink") && (
        <p className="rounded-md bg-[var(--color-border-gray-light)] px-3 py-2 text-xs">
          {t("auth.emailLinkOpened")}
        </p>
      )}

      {inAppBrowser ? (
        <InAppBrowserNotice app={inAppBrowser} />
      ) : (
      <button
        onClick={() => handleOAuth("google")}
        className="relative flex h-11 items-center justify-center rounded-md border border-[var(--color-border-gray)] text-sm font-medium"
      >
        <span className="absolute left-3 top-1/2 -translate-y-1/2">
          <GoogleIcon />
        </span>
        <span>{t("auth.google")}</span>
      </button>
      )}
      {SHOW_FACEBOOK_LOGIN && (
      <button
        onClick={() => handleOAuth("facebook")}
        className="relative flex h-11 items-center justify-center rounded-md border border-[var(--color-border-gray)] text-sm font-medium"
      >
        <span className="absolute left-3 top-1/2 -translate-y-1/2">
          <FacebookIcon />
        </span>
        <span>{t("auth.facebook")}</span>
      </button>
      )}

      <div className="my-1 flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
        <div className="h-px flex-1 bg-[var(--color-border-gray-light)]" />
        {t("auth.email")}
        <div className="h-px flex-1 bg-[var(--color-border-gray-light)]" />
      </div>

      <form onSubmit={handleEmailLogin} className="flex flex-col gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("auth.emailPlaceholder")}
          className="h-11 rounded-md border border-[var(--color-border-gray)] px-3 text-sm outline-none focus:border-[var(--color-brand-red)]"
        />
        <PasswordInput
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t("auth.passwordPlaceholder")}
          className="h-11 rounded-md border border-[var(--color-border-gray)] px-3 text-sm outline-none focus:border-[var(--color-brand-red)]"
        />
        {error && <p className="text-xs text-[var(--color-brand-red)]">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="relative h-11 rounded-md bg-[var(--color-brand-red)] text-sm font-semibold text-white disabled:opacity-50 gg-glossy-btn"
        >
          {t("auth.login")}
        </button>
      </form>

      <div className="flex justify-center text-xs text-[var(--color-text-muted)]">
        <Link href="/forgot-password" className="hover:text-[var(--color-brand-red)]">
          {t("auth.forgotPassword")}
        </Link>
      </div>
      <p className="text-center text-[11px] text-[var(--color-text-muted)]">
        {t("auth.noFindId")}
      </p>
    </div>
  );
}

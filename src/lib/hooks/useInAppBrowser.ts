"use client";

import { useSyncExternalStore } from "react";
import { detectInAppBrowser, type InAppBrowser } from "@/lib/inAppBrowser";

const subscribe = () => () => {};

/** The app whose built-in browser is showing the page; null on the server and in normal browsers. */
export function useInAppBrowser(): InAppBrowser | null {
  return useSyncExternalStore(
    subscribe,
    () => detectInAppBrowser(navigator.userAgent),
    () => null,
  );
}

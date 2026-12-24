import { test } from "node:test";
import assert from "node:assert/strict";
import { detectInAppBrowser, externalLoginUrl, openInBrowserHref } from "./inAppBrowser.mjs";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-S921N Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.0.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

test("detects the built-in browsers of common apps", () => {
  const cases = {
    tiktok: [`${ANDROID} musical_ly_2023 BytedanceWebview/d8a21c6`, `${IPHONE} musical_ly_36.1.0`],
    instagram: [`${ANDROID} Instagram 350.0.0`, `${IPHONE} Instagram 350.0.0`],
    facebook: [`${ANDROID} [FB_IAB/FB4A;FBAV/480.0.0;]`, `${IPHONE} [FBAN/FBIOS;FBAV/480.0]`],
    kakaotalk: [`${IPHONE} KAKAOTALK 11.0.0`],
    line: [`${IPHONE} Safari Line/14.0.0`],
    zalo: [`${ANDROID} Zalo android/12100`],
    other: [ANDROID],
  };
  for (const [app, agents] of Object.entries(cases)) {
    for (const ua of agents) assert.equal(detectInAppBrowser(ua), app, ua);
  }
});

test("leaves normal browsers alone", () => {
  for (const ua of [
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
    `${IPHONE.replace("Mobile", "Version/18.0 Mobile")} Safari/604.1`,
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
  ]) assert.equal(detectInAppBrowser(ua), null, ua);
});

test("open-in-browser link per app and phone", () => {
  const url = externalLoginUrl("https://gupgupkorea.com", "tiktok");
  assert.match(url, /^https:\/\/gupgupkorea\.com\/login\?utm_source=tiktok&/);
  assert.match(openInBrowserHref(url, "tiktok", ANDROID), /^intent:\/\/gupgupkorea\.com\/login\?utm_source=tiktok.*#Intent;scheme=https;.*;end$/);
  assert.equal(openInBrowserHref(url, "tiktok", IPHONE), null);
  assert.equal(openInBrowserHref(url, "kakaotalk", IPHONE), `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`);
  assert.ok(openInBrowserHref(url, "line", IPHONE).endsWith("&openExternalBrowser=1"));
});

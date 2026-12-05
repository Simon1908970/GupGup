// Daily SNS 뷰어 — news-digest/kculture/countries 폴더의 국가별 SNS 리서치 결과를
// http://localhost:3030 에서 보여주는 로컬 서버. (2026-12-02: "줍줍 뉴스 뷰어"에서 전면 개편 —
// 옛 daily/kculture 날짜별 다이제스트·원본 JSON 브라우저는 그 파이프라인들의 폐지와 함께 제거했다.)
// 외부 패키지 없이 Node 내장 모듈만 사용. 127.0.0.1 에만 열리므로 내 컴퓨터에서만 접속 가능.
//   실행:  node news-digest/viewer/server.mjs        (보통은 "open-viewer.bat" 더블클릭)
//   옵션:  --no-open  브라우저 자동 열기 안 함 / PORT 환경변수로 포트 변경

import http from "node:http";
import { readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exec } from "node:child_process";
import { COUNTRIES } from "../kculture/countries/_lib.mjs";

const PORT = Number(process.env.PORT) || 3030; // 3000은 줍줍 Next.js 개발 서버와 겹칠 수 있어 3030 사용
const HOST = "127.0.0.1";
const VIEWER_DIR = path.dirname(fileURLToPath(import.meta.url));
const DIGEST_DIR = path.resolve(VIEWER_DIR, "..");
const COUNTRIES_DIR = path.join(DIGEST_DIR, "kculture", "countries");
const URL_ = `http://localhost:${PORT}`;

export function listCountries(dir = COUNTRIES_DIR) {
  return COUNTRIES.map(({ code, label }) => {
    const file = path.join(dir, `${code}.md`);
    let updated = null;
    try {
      updated = statSync(file).mtimeMs;
    } catch {
      // 아직 이 나라는 조사 전
    }
    return { code, label, updated };
  });
}

function readText(p) {
  return readFileSync(p, "utf8").replace(/^﻿/, "");
}

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

const server = http.createServer((req, res) => {
  try {
    const u = new URL(req.url, URL_);
    const parts = u.pathname.split("/").filter(Boolean);

    if (u.pathname === "/" || u.pathname === "/index.html") {
      return send(res, 200, readFileSync(path.join(VIEWER_DIR, "index.html")), "text/html; charset=utf-8");
    }

    // GET /api/list → 9개국 목록(최종 갱신 시각 포함)
    if (u.pathname === "/api/list") {
      return send(res, 200, { countries: listCountries() });
    }

    // GET /api/country/:code → 국가별 누적 SNS 리서치 파일 원문
    if (parts[0] === "api" && parts[1] === "country" && parts.length === 3) {
      const code = parts[2];
      if (!COUNTRIES.some((c) => c.code === code)) return send(res, 400, { error: "bad request" });
      const file = path.join(COUNTRIES_DIR, `${code}.md`);
      if (!existsSync(file)) return send(res, 404, { error: "not found" });
      return send(res, 200, { file: `${code}.md`, mtime: statSync(file).mtimeMs, markdown: readText(file) });
    }

    send(res, 404, { error: "not found" });
  } catch (err) {
    console.error(err);
    send(res, 500, { error: String(err.message || err) });
  }
});

function openBrowser() {
  if (process.argv.includes("--no-open")) return;
  const cmd = process.platform === "win32" ? `start "" "${URL_}"`
    : process.platform === "darwin" ? `open "${URL_}"` : `xdg-open "${URL_}"`;
  exec(cmd, () => {});
}

function start() {
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      // 이미 켜져 있으면 브라우저만 열고 종료
      console.log(`이미 실행 중입니다 → ${URL_}`);
      openBrowser();
      setTimeout(() => process.exit(0), 500);
    } else {
      console.error(err);
      process.exit(1);
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`Daily SNS 뷰어 실행 중 → ${URL_}`);
    console.log(`보는 폴더: ${COUNTRIES_DIR}`);
    console.log("이 창을 닫으면 뷰어가 꺼집니다.");
    openBrowser();
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  start();
}

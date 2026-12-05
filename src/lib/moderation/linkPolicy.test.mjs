import { test } from "node:test";
import assert from "node:assert/strict";
import { containsLink, containsDisallowedBodyLink } from "./linkPolicy.mjs";

test("containsLink: http(s) 링크는 true", () => {
  assert.equal(containsLink("여기 보세요 https://example.com/abc"), true);
});

test("containsLink: www. 링크는 true", () => {
  assert.equal(containsLink("www.example.com 확인해보세요"), true);
});

test("containsLink: 스킴 없는 일반 도메인도 true", () => {
  assert.equal(containsLink("naver.com 에서 찾아보세요"), true);
});

test("containsLink: 단축 URL(bit.ly/abc)도 true", () => {
  assert.equal(containsLink("bit.ly/abc123 눌러주세요"), true);
});

test("containsLink: 유튜브/틱톡/페이스북 링크도 true (댓글에서는 예외 없음)", () => {
  assert.equal(containsLink("https://youtu.be/dQw4w9WgXcQ"), true);
  assert.equal(containsLink("https://www.tiktok.com/@user/video/1234567890123456789"), true);
  assert.equal(containsLink("https://www.facebook.com/someone/videos/123456"), true);
});

test("containsLink: 링크 없는 평범한 문장은 false", () => {
  assert.equal(containsLink("오늘 날씨가 정말 좋네요"), false);
});

test("containsLink: 빈 문자열은 false", () => {
  assert.equal(containsLink(""), false);
});

test("containsLink: 소수점 숫자 같은 문자열은 false (오탐 방지)", () => {
  assert.equal(containsLink("가격이 3.5 정도 돼요"), false);
});

test("containsDisallowedBodyLink: 유튜브 영상 링크만 있으면 false (허용)", () => {
  assert.equal(containsDisallowedBodyLink("영상 보세요 https://youtu.be/dQw4w9WgXcQ"), false);
});

test("containsDisallowedBodyLink: 틱톡 영상 링크만 있으면 false (허용)", () => {
  assert.equal(
    containsDisallowedBodyLink("https://www.tiktok.com/@user/video/1234567890123456789"),
    false,
  );
});

test("containsDisallowedBodyLink: 페이스북 영상/게시물 링크만 있으면 false (허용)", () => {
  assert.equal(containsDisallowedBodyLink("https://www.facebook.com/someone/videos/123456"), false);
  assert.equal(containsDisallowedBodyLink("https://www.facebook.com/someone/posts/123456"), false);
});

test("containsDisallowedBodyLink: 일반 뉴스/외부 링크가 섞이면 true (차단)", () => {
  assert.equal(
    containsDisallowedBodyLink(
      "영상 https://youtu.be/dQw4w9WgXcQ 그리고 기사 https://news.example.com/article/1",
    ),
    true,
  );
});

test("containsDisallowedBodyLink: 스킴 없는 일반 도메인도 true (차단)", () => {
  assert.equal(containsDisallowedBodyLink("naver.com 확인해보세요"), true);
});

test("containsDisallowedBodyLink: 링크가 전혀 없으면 false", () => {
  assert.equal(containsDisallowedBodyLink("오늘은 날씨가 좋네요"), false);
});

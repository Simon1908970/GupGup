import { detectEmbed } from "../embeds.mjs";

// A token is treated as a link if it has an explicit scheme/"www." prefix,
// or if it looks like a bare domain (one or more "label." groups followed
// by a letters-only TLD, optionally with a path/query/fragment). The bare-
// domain form deliberately has no scheme requirement so that unmarked
// links like "bit.ly/abc" or "naver.com" are still caught.
const SCHEME_OR_WWW = /^(?:[a-z][a-z0-9+.-]*:\/\/|www\.)\S+$/i;
const BARE_DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}(?:[/?#]\S*)?$/i;

function isLinkToken(token) {
  return SCHEME_OR_WWW.test(token) || BARE_DOMAIN.test(token);
}

function tokensOf(text) {
  return (text ?? "").split(/\s+/).filter(Boolean);
}

/** True if the text contains anything that looks like a web link. */
export function containsLink(text) {
  return tokensOf(text).some(isLinkToken);
}

function normalizeForEmbedCheck(token) {
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(token) ? token : `https://${token}`;
}

/**
 * True if the text contains a link that is NOT a supported SNS video/post
 * embed (YouTube, TikTok, Facebook video or post) -- i.e. a link post
 * bodies should not be allowed to carry.
 */
export function containsDisallowedBodyLink(text) {
  return tokensOf(text).some(
    (token) => isLinkToken(token) && !detectEmbed(normalizeForEmbedCheck(token)),
  );
}

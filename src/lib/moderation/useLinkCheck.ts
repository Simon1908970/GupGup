import { useEffect, useState } from "react";
import { containsLink, containsDisallowedBodyLink } from "./linkPolicy";

/** 댓글용: 어떤 링크든(SNS 포함) 하나라도 있으면 true. */
export function useCommentLinkCheck(text: string, delayMs = 300): boolean {
  const [hasLink, setHasLink] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasLink(containsLink(text));
    }, delayMs);
    return () => clearTimeout(timer);
  }, [text, delayMs]);

  return hasLink;
}

/** 게시글 본문용: 유튜브·틱톡·페이스북 영상/게시물 링크가 아닌 링크가 있으면 true. */
export function useBodyLinkCheck(text: string, delayMs = 300): boolean {
  const [hasDisallowedLink, setHasDisallowedLink] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasDisallowedLink(containsDisallowedBodyLink(text));
    }, delayMs);
    return () => clearTimeout(timer);
  }, [text, delayMs]);

  return hasDisallowedLink;
}

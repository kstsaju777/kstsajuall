import type { NextRequest } from "next/server";
import { shortLinkRedirect } from "@/lib/short-link";

// 네이버 블로그 글 끝 링크용: /b → /?utm_source=naver_blog&utm_medium=blog
export function GET(request: NextRequest) {
  return shortLinkRedirect(request, { utm_source: "naver_blog", utm_medium: "blog" }, "/");
}

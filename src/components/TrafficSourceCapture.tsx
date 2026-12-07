"use client";

import { useEffect } from "react";
import { TRAFFIC_COOKIE, TRAFFIC_COOKIE_MAX_AGE, detectTrafficSource, encodeTrafficCookie } from "@/lib/traffic-source";

// 방문 시 유입 경로를 쿠키에 저장 → 주문 생성 API가 읽어서 주문에 기록한다.
// 출처가 확인되지 않는 방문(직접 방문, 사이트 안 이동)은 기존 값을 그대로 둔다.
export function TrafficSourceCapture() {
  useEffect(() => {
    try {
      const src = detectTrafficSource({
        search: window.location.search,
        referrer: document.referrer,
        userAgent: navigator.userAgent,
        host: window.location.hostname,
        pathname: window.location.pathname,
      });
      if (!src) return;
      const secure = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${TRAFFIC_COOKIE}=${encodeTrafficCookie(src)}; Max-Age=${TRAFFIC_COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
    } catch {
      /* 기록 실패는 무시 — 결제에 영향 없음 */
    }
  }, []);

  return null;
}

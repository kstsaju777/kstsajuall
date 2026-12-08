// =====================================================
// 주문 유입 경로(어디서 들어와서 샀는지) 기록
// =====================================================
// 1) 방문할 때(TrafficSourceCapture) utm·fbclid·인앱 브라우저·외부 referrer를 보고
//    유입 경로를 쿠키(hy_src)에 30일 동안 저장한다. 출처가 없는 방문(직접 방문·사이트 안 이동)은
//    기존 값을 덮어쓰지 않는다 = "마지막으로 어디서 들어왔는지" 기준.
// 2) 주문을 만들 때(api/orders/create*) 쿠키를 읽어 orders.traffic_source 에 저장한다.
// 3) 어드민 결제 내역에서 주문마다 "메타광고 / 스레드 / 당근 …"으로 보여준다.

export const TRAFFIC_COOKIE = "hy_src";
export const TRAFFIC_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30일

export type TrafficSource = {
  source: string; // meta, threads, daangn, naver, instagram, google.com …
  medium?: string; // paid, bio, cpc, inapp, referral …
  campaign?: string;
  content?: string;
  landing?: string; // 처음 도착한 경로
  at?: string; // 기록 시각(ISO)
};

const clip = (v: unknown, n = 80): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, n) : undefined;

// 브라우저 정보로 유입 경로를 판정. 출처를 알 수 없으면 null(=기존 값 유지)
export function detectTrafficSource(opts: {
  search: string;
  referrer: string;
  userAgent: string;
  host: string;
  pathname: string;
}): TrafficSource | null {
  const p = new URLSearchParams(opts.search);
  const base = { landing: clip(opts.pathname, 120), at: new Date().toISOString() };
  const utmSource = clip(p.get("utm_source"));
  if (utmSource) {
    return {
      source: utmSource.toLowerCase(),
      medium: clip(p.get("utm_medium")),
      campaign: clip(p.get("utm_campaign")),
      content: clip(p.get("utm_content")),
      ...base,
    };
  }
  if (p.get("fbclid")) return { source: "meta", medium: "fbclid", ...base };

  const ua = opts.userAgent;
  if (/Barcelona/i.test(ua)) return { source: "threads", medium: "inapp", ...base };
  if (/Instagram/i.test(ua)) return { source: "instagram", medium: "inapp", ...base };
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return { source: "facebook", medium: "inapp", ...base };
  if (/KAKAOTALK/i.test(ua)) return { source: "kakaotalk", medium: "inapp", ...base };
  if (/NAVER\(inapp/i.test(ua)) {
    // 네이버 앱: referrer가 있으면 블로그·검색·카페를 구분
    const r = opts.referrer.toLowerCase();
    const source = r.includes("blog.naver") ? "naver_blog" : r.includes("search.naver") ? "naver_search" : r.includes("cafe.naver") ? "naver_cafe" : "naver";
    return { source, medium: "inapp", ...base };
  }

  if (opts.referrer) {
    try {
      const refHost = new URL(opts.referrer).hostname.replace(/^www\./, "").replace(/^m\./, "");
      const selfHost = opts.host.replace(/^www\./, "");
      if (refHost && refHost !== selfHost && !refHost.endsWith("tosspayments.com")) {
        return { source: refHost.slice(0, 80), medium: "referral", ...base };
      }
    } catch {
      /* 무시 */
    }
  }
  return null;
}

export function encodeTrafficCookie(src: TrafficSource): string {
  return encodeURIComponent(JSON.stringify(src));
}

export function parseTrafficCookie(raw: string | undefined | null): TrafficSource | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(decodeURIComponent(raw));
    const source = clip(obj?.source);
    if (!source) return null;
    return {
      source,
      medium: clip(obj.medium),
      campaign: clip(obj.campaign),
      content: clip(obj.content),
      landing: clip(obj.landing, 120),
      at: clip(obj.at, 40),
    };
  } catch {
    return null;
  }
}

// 어드민 표시용 짧은 이름 + 색
export function trafficLabel(src: TrafficSource | null | undefined): { label: string; color: string } {
  if (!src?.source) return { label: "직접/모름", color: "#9ca3af" };
  const s = src.source.toLowerCase();
  const m = (src.medium ?? "").toLowerCase();
  // 메타 광고 URL 매개변수 utm_source={{site_source_name}} → ig / fb / an / msg 로 들어온다
  const META_SITES = ["facebook", "instagram", "ig", "fb", "an", "msg", "th", "threads"];
  if (s === "meta" || (META_SITES.includes(s) && m === "paid")) return { label: "메타광고", color: "#1877f2" };
  if (s === "naver_blog" || s.endsWith("blog.naver.com")) return { label: "네이버블로그", color: "#03c75a" };
  if (s === "facebook" || s.endsWith("facebook.com")) return { label: "페이스북", color: "#1877f2" };
  if (s === "instagram" || s.endsWith("instagram.com")) return { label: "인스타", color: "#d6249f" };
  if (s === "threads" || s.endsWith("threads.net") || s.endsWith("threads.com")) return { label: "스레드", color: "#111111" };
  if (s === "daangn" || s === "karrot" || s.endsWith("daangn.com")) return { label: "당근", color: "#ff6f0f" };
  if (s.startsWith("naver") || s.endsWith("naver.com")) return { label: m === "cpc" ? "네이버광고" : "네이버", color: "#03c75a" };
  if (s === "kakaotalk" || s.endsWith("kakao.com")) return { label: "카톡", color: "#c9a800" };
  if (s.includes("google")) return { label: "구글", color: "#4285f4" };
  if (s === "kmong" || s.endsWith("kmong.com")) return { label: "크몽", color: "#7c3aed" };
  if (s === "youtube" || s.endsWith("youtube.com")) return { label: "유튜브", color: "#ff0000" };
  return { label: src.source, color: "#6b7280" };
}

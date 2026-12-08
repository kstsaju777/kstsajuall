import type { NextRequest } from "next/server";
import type { createServiceClient } from "@/lib/supabase/server";
import { TRAFFIC_COOKIE, parseTrafficCookie } from "@/lib/traffic-source";

// 주문 생성 직후 유입 경로를 orders.traffic_source 에 기록한다.
// 실패(컬럼 미생성 등)해도 주문·결제에는 영향이 없도록 오류는 삼킨다.
export async function saveOrderTrafficSource(
  service: ReturnType<typeof createServiceClient>,
  orderUuid: string,
  request: NextRequest
): Promise<void> {
  try {
    let src = parseTrafficCookie(request.cookies.get(TRAFFIC_COOKIE)?.value);
    // 유입 쿠키가 없어도 메타 광고를 클릭한 적이 있으면 픽셀이 _fbc 쿠키(90일)를 남긴다 → 메타로 본다
    if (!src && request.cookies.get("_fbc")?.value) src = { source: "meta", medium: "fbc", at: new Date().toISOString() };
    if (!src) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (service.from("orders") as any).update({ traffic_source: src }).eq("id", orderUuid);
  } catch {
    /* 무시 */
  }
}

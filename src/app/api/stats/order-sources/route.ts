// 메타 광고 대시보드(claude.ai 아티팩트)가 불러가는 "유입 경로별 실제 주문 수·매출" 집계.
// 개인정보 없이 숫자만 돌려준다. 주소에 붙는 키(k)가 맞아야 응답한다.
// 키 = HMAC-SHA256(SUPABASE_SECRET_KEY, "order-sources") 앞 24자리 — 별도 환경변수 없이 서버만 계산 가능.
import { NextResponse, type NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createServiceClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/auth";
import { trafficLabel, type TrafficSource } from "@/lib/traffic-source";

export const dynamic = "force-dynamic";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "no-store",
};
const TEST_EMAIL_BLACKLIST = new Set(["kimguback@gmail.com"]);
const DAY = 24 * 60 * 60 * 1000;
const KST = 9 * 60 * 60 * 1000;

function expectedKey(): string {
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update("order-sources").digest("hex").slice(0, 24);
}

// 메타 date_preset과 같은 기간(KST): today, yesterday, last_Nd = 오늘 제외 N일
function range(period: string): { from: Date; to: Date } {
  const now = Date.now();
  const todayStart = Math.floor((now + KST) / DAY) * DAY - KST;
  if (period === "yesterday") return { from: new Date(todayStart - DAY), to: new Date(todayStart) };
  const m = /^last_(\d+)d$/.exec(period);
  if (m) {
    const n = Math.min(90, Math.max(1, Number(m[1])));
    return { from: new Date(todayStart - n * DAY), to: new Date(todayStart) };
  }
  return { from: new Date(todayStart), to: new Date(now + 60_000) };
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function GET(request: NextRequest) {
  const k = request.nextUrl.searchParams.get("k") ?? "";
  const exp = expectedKey();
  if (k.length !== exp.length || !timingSafeEqual(Buffer.from(k), Buffer.from(exp))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403, headers: CORS });
  }
  const period = request.nextUrl.searchParams.get("period") ?? "today";
  const { from, to } = range(period);

  const service = createServiceClient();
  const [{ data: admins }, { data: orders, error }] = await Promise.all([
    service.from("profiles").select("id").in("email", ADMIN_EMAILS),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (service.from("orders") as any)
      .select("id, amount, user_id, guest_email, coupon_user_coupon_id, traffic_source")
      .eq("status", "paid")
      .gte("created_at", from.toISOString())
      .lt("created_at", to.toISOString())
      .limit(1000),
  ]);
  if (error) return NextResponse.json({ error: "query_failed" }, { status: 500, headers: CORS });

  const adminIds = new Set((admins ?? []).map((a) => a.id));
  type Row = { amount: number; user_id: string | null; guest_email: string | null; coupon_user_coupon_id: string | null; traffic_source: TrafficSource | null };
  const real = ((orders ?? []) as Row[]).filter(
    (o) =>
      o.amount > 0 &&
      !o.coupon_user_coupon_id &&
      !(o.user_id && adminIds.has(o.user_id)) &&
      !(o.guest_email && TEST_EMAIL_BLACKLIST.has(o.guest_email))
  );

  const by = new Map<string, { label: string; color: string; count: number; revenue: number }>();
  for (const o of real) {
    const { label, color } = trafficLabel(o.traffic_source);
    const cur = by.get(label) ?? { label, color, count: 0, revenue: 0 };
    cur.count += 1;
    cur.revenue += o.amount;
    by.set(label, cur);
  }

  return NextResponse.json(
    {
      period,
      from: from.toISOString(),
      to: to.toISOString(),
      total: { count: real.length, revenue: real.reduce((s, o) => s + o.amount, 0) },
      bySource: Array.from(by.values()).sort((a, b) => b.count - a.count),
    },
    { headers: CORS }
  );
}

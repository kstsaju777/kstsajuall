-- 주문 유입 경로(메타광고/스레드/당근/네이버 …) 기록용
-- 예: {"source":"meta","medium":"paid","campaign":"welcome_v1","content":"sub_total","landing":"/welcome","at":"2026-12-07T..."}
alter table public.orders add column if not exists traffic_source jsonb;

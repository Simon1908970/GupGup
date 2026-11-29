-- 2026-11-11에 "안 쓴다"는 판단으로 제거했던 오늘의 한국어 연습문제 위젯을
-- 2026-11-29에 사용자 요청으로 복구한다. 0037에서 drop한 topik_questions를
-- 원래 스키마(0019) 그대로 다시 만든다.
create table topik_questions (
  id uuid primary key default gen_random_uuid(),
  display_date date not null unique,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  type text not null check (type in ('vocab', 'grammar', 'reading')),
  passage text,
  question text not null,
  choices jsonb not null,
  answer_index smallint not null check (answer_index between 0 and 3),
  explanation text not null,
  created_at timestamptz not null default now()
);

alter table topik_questions enable row level security;
create policy "topik questions are publicly readable"
  on topik_questions for select using (true);
-- insert/update/delete 정책 없음 = 기본 거부. 발행 스크립트는 service role로 upsert.

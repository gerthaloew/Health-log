-- =====================================================================
-- 건강 기록 앱 DB 구조 스냅샷 (Supabase 프로젝트 "Health log")
-- 기준: 2026-12-12, 실제 DB에서 읽어 온 내용이에요.
--
-- 이 파일은 "지금 DB가 어떻게 생겼는지"를 저장소에 남기는 기록이에요.
-- - 실제 데이터, 비밀 값(알림 개인키, 정기 실행 비밀 값)은 들어 있지 않아요.
-- - DB를 바꾸면 이 파일도 같이 고쳐요 (supabase/README.md 참고).
-- - 처음 표들(schema1~5)은 마이그레이션 기록 없이 만들어져서, 마이그레이션 목록만으로는
--   DB를 다시 만들 수 없어요. 그래서 마이그레이션 대신 현재 상태 전체를 적어 둬요.
-- =====================================================================

-- ---------- 확장 기능 ----------
-- plpgsql(pg_catalog), pg_stat_statements·uuid-ossp·pgcrypto(extensions),
-- supabase_vault(vault), pg_net(public), pg_cron(pg_catalog)

-- ---------- 표 ----------
create table public.profiles (
  id uuid not null,
  display_name text default '회원'::text not null,
  role text default 'member'::text not null,
  invite_code text default upper(substr(md5((gen_random_uuid())::text), 1, 6)),
  created_at timestamp with time zone default now() not null,
  gender text,
  staff_consent boolean default false not null,
  staff_edit_ok boolean default false not null,
  is_demo boolean default false not null,
  constraint profiles_invite_code_key UNIQUE (invite_code),
  constraint profiles_pkey PRIMARY KEY (id),
  constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint profiles_gender_check CHECK ((gender = ANY (ARRAY['female'::text, 'male'::text]))),
  constraint profiles_role_check CHECK ((role = ANY (ARRAY['member'::text, 'trainer'::text, 'admin'::text])))
);

create table public.goals (
  user_id uuid not null,
  carb_g numeric default 220 not null,
  protein_g numeric default 90 not null,
  fat_g numeric default 55 not null,
  target_weight numeric,
  updated_at timestamp with time zone default now() not null,
  burn_goal integer,
  workout_days_goal smallint,
  constraint goals_pkey PRIMARY KEY (user_id),
  constraint goals_workout_days_goal_check CHECK (((workout_days_goal >= 1) AND (workout_days_goal <= 31))),
  constraint goals_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.ddays (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  date date not null,
  constraint ddays_pkey PRIMARY KEY (id),
  constraint ddays_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.notif_prefs (
  user_id uuid not null,
  meal boolean default true not null,
  lesson boolean default true not null,
  note boolean default true not null,
  inquiry boolean default true not null,
  meal_hour integer default 20 not null,
  updated_at timestamp with time zone default now() not null,
  meal_b boolean default true not null,
  meal_l boolean default true not null,
  meal_hour_b integer default 9 not null,
  meal_hour_l integer default 13 not null,
  error boolean default true not null, -- 관리자 오류 알림 (v1.7.0)
  constraint notif_prefs_pkey PRIMARY KEY (user_id),
  constraint notif_prefs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint notif_prefs_meal_hour_b_check CHECK (((meal_hour_b >= 0) AND (meal_hour_b <= 23))),
  constraint notif_prefs_meal_hour_check CHECK (((meal_hour >= 0) AND (meal_hour <= 23))),
  constraint notif_prefs_meal_hour_l_check CHECK (((meal_hour_l >= 0) AND (meal_hour_l <= 23)))
);

create table public.push_subscriptions (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  ua text,
  created_at timestamp with time zone default now() not null,
  constraint push_subscriptions_endpoint_key UNIQUE (endpoint),
  constraint push_subscriptions_pkey PRIMARY KEY (id),
  constraint push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.push_log (
  id bigserial not null,
  user_id uuid not null,
  kind text not null,
  ref text not null,
  sent_at timestamp with time zone default now() not null,
  constraint push_log_user_id_kind_ref_key UNIQUE (user_id, kind, ref),
  constraint push_log_pkey PRIMARY KEY (id),
  constraint push_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.notifications (
  id bigserial not null,
  user_id uuid not null,
  kind text default ''::text not null,
  title text default ''::text not null,
  body text default ''::text not null,
  url text default './'::text not null,
  created_at timestamp with time zone default now() not null,
  read_at timestamp with time zone,
  constraint notifications_pkey PRIMARY KEY (id),
  constraint notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);
create index notifications_user_created_idx on public.notifications using btree (user_id, created_at desc);
alter table public.notifications enable row level security;
create policy notif_own_select on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notif_own_update on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notif_own_delete on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

create table public.health_tokens (
  user_id uuid not null,
  token text not null,
  created_at timestamp with time zone default now() not null,
  last_sync timestamp with time zone,
  constraint health_tokens_token_key UNIQUE (token),
  constraint health_tokens_pkey PRIMARY KEY (user_id),
  constraint health_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.workout_logs (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  log_date date not null,
  kinds text[] default '{}'::text[] not null,
  categories text[] default '{}'::text[] not null,
  parts text[] default '{}'::text[] not null,
  main_exercise text,
  calories integer default 0 not null,
  condition text,
  created_at timestamp with time zone default now() not null,
  notes text,
  duration_min integer,
  avg_hr integer,
  effort integer,
  distance_km numeric,
  source text,
  ext_id text,
  start_at timestamp with time zone,
  duration_sec integer,
  rev integer default 0 not null,
  updated_at timestamp with time zone,
  updated_by uuid,
  constraint workout_logs_pkey PRIMARY KEY (id),
  constraint workout_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint workout_logs_duration_sec_chk CHECK (((duration_sec IS NULL) OR ((duration_sec >= 0) AND (duration_sec <= 86400)))),
  constraint workout_logs_extra_chk CHECK ((((effort IS NULL) OR ((effort >= 1) AND (effort <= 10))) AND ((duration_min IS NULL) OR ((duration_min >= 0) AND (duration_min <= 1440))) AND ((avg_hr IS NULL) OR ((avg_hr >= 20) AND (avg_hr <= 260))) AND ((distance_km IS NULL) OR (distance_km >= (0)::numeric))))
);

create table public.workout_sets (
  id uuid default gen_random_uuid() not null,
  workout_id uuid not null,
  user_id uuid not null,
  exercise text not null,          -- 운동 이름이 글자 그대로 저장돼요 (이름 변경 = DB 이관)
  set_no integer default 1 not null,
  weight_kg numeric,
  reps integer,
  created_at timestamp with time zone default now() not null,
  drop_no integer default 0 not null,
  note text,                       -- 큐잉 메모
  constraint workout_sets_pkey PRIMARY KEY (id),
  constraint workout_sets_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint workout_sets_workout_id_fkey FOREIGN KEY (workout_id) REFERENCES public.workout_logs(id) ON DELETE CASCADE
);

create table public.workout_cardio (
  id uuid default gen_random_uuid() not null,
  workout_id uuid not null,
  user_id uuid not null,
  name text not null,
  intensity text,
  duration_min numeric,
  calories integer,
  created_at timestamp with time zone default now() not null,
  duration_sec integer,
  constraint workout_cardio_pkey PRIMARY KEY (id),
  constraint workout_cardio_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint workout_cardio_workout_id_fkey FOREIGN KEY (workout_id) REFERENCES public.workout_logs(id) ON DELETE CASCADE
);

create table public.workout_media (
  id uuid default gen_random_uuid() not null,
  workout_id uuid not null,
  user_id uuid not null,
  exercise text,
  kind text not null,
  path text not null,
  created_at timestamp with time zone default now() not null,
  constraint workout_media_pkey PRIMARY KEY (id),
  constraint workout_media_workout_id_fkey FOREIGN KEY (workout_id) REFERENCES public.workout_logs(id) ON DELETE CASCADE,
  constraint workout_media_kind_check CHECK ((kind = ANY (ARRAY['photo'::text, 'video'::text])))
);

create table public.user_exercises (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  part text,
  constraint user_exercises_user_id_name_key UNIQUE (user_id, name),
  constraint user_exercises_pkey PRIMARY KEY (id),
  constraint user_exercises_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- F-09 운동 메모(영구 메모칸, v1.10.0): 사람·운동 이름마다 하나. 기록 표와 같은 접근 정책.
create table public.exercise_notes (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  name text not null,
  note text not null,
  updated_at timestamp with time zone default now() not null,
  updated_by uuid,
  constraint exercise_notes_pkey PRIMARY KEY (id),
  constraint exercise_notes_user_id_name_key UNIQUE (user_id, name),
  constraint exercise_notes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint exercise_notes_note_len CHECK (char_length(note) between 1 and 1000)
);
create table public.user_routines (
  user_id uuid not null,
  name text,
  days jsonb default '[]'::jsonb not null,
  updated_at timestamp with time zone default now() not null,
  constraint user_routines_pkey PRIMARY KEY (user_id),
  constraint user_routines_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.meal_logs (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  log_date date not null,
  meal_type text not null,
  name text not null,
  calories numeric default 0 not null,
  carb_g numeric default 0 not null,
  protein_g numeric default 0 not null,
  fat_g numeric default 0 not null,
  photo_path text,
  created_at timestamp with time zone default now() not null,
  amount text,
  items jsonb,
  constraint meal_logs_pkey PRIMARY KEY (id),
  constraint meal_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint meal_logs_meal_type_check CHECK ((meal_type = ANY (ARRAY['아침'::text, '점심'::text, '저녁'::text, '간식'::text])))
);

create table public.user_foods (
  id uuid default gen_random_uuid() not null,
  user_id uuid default auth.uid() not null,
  name text not null,
  amount text,
  kcal numeric default 0 not null,
  carb_g numeric default 0 not null,
  protein_g numeric default 0 not null,
  fat_g numeric default 0 not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  constraint user_foods_user_id_name_key UNIQUE (user_id, name),
  constraint user_foods_pkey PRIMARY KEY (id),
  constraint user_foods_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.body_logs (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  log_date date not null,
  weight numeric,
  muscle_mass numeric,
  body_fat_mass numeric,
  memo text,
  created_at timestamp with time zone default now() not null,
  constraint body_logs_pkey PRIMARY KEY (id),
  constraint body_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.sleep_logs (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  log_date date not null,
  minutes integer not null,
  created_at timestamp with time zone default now() not null,
  sleep_start timestamp with time zone,
  sleep_end timestamp with time zone,
  source text default 'manual'::text not null,
  constraint sleep_logs_user_id_log_date_key UNIQUE (user_id, log_date),
  constraint sleep_logs_pkey PRIMARY KEY (id),
  constraint sleep_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint sleep_logs_minutes_check CHECK (((minutes >= 0) AND (minutes <= 1440)))
);

create table public.cycle_logs (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  start_date date not null,
  end_date date,
  flow text,
  pain integer,
  painkiller boolean default false not null,
  constraint cycle_logs_pkey PRIMARY KEY (id),
  constraint cycle_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint cycle_logs_flow_check CHECK ((flow = ANY (ARRAY['spotting'::text, 'light'::text, 'medium'::text, 'heavy'::text]))),
  constraint cycle_logs_pain_check CHECK (((pain >= 0) AND (pain <= 10)))
);

create table public.trainer_emails (
  email text not null,             -- 이 주소로 가입하면 트레이너가 돼요 (handle_new_user)
  constraint trainer_emails_pkey PRIMARY KEY (email)
);

create table public.trainer_links (
  id uuid default gen_random_uuid() not null,
  member_id uuid not null,
  trainer_id uuid not null,
  status text default 'active'::text not null,
  share_body boolean default true not null,
  share_meals boolean default true not null,
  share_workouts boolean default true not null,
  share_cycle boolean default true not null,
  created_at timestamp with time zone default now() not null,
  consented_at timestamp with time zone default now() not null,
  constraint trainer_links_member_id_trainer_id_key UNIQUE (member_id, trainer_id),
  constraint trainer_links_pkey PRIMARY KEY (id),
  constraint trainer_links_member_id_fkey FOREIGN KEY (member_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint trainer_links_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint trainer_links_status_check CHECK ((status = ANY (ARRAY['active'::text, 'revoked'::text])))
);

create table public.trainer_notes (
  id uuid default gen_random_uuid() not null,
  member_id uuid not null,
  author_id uuid not null,
  note_date date not null,
  body text not null,
  created_at timestamp with time zone default now() not null,
  kind text default 'note'::text not null,
  constraint trainer_notes_pkey PRIMARY KEY (id),
  constraint trainer_notes_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint trainer_notes_member_id_fkey FOREIGN KEY (member_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.trainer_holidays (
  id uuid default gen_random_uuid() not null,
  trainer_id uuid not null,
  day date not null,
  note text,
  constraint trainer_holidays_trainer_id_day_key UNIQUE (trainer_id, day),
  constraint trainer_holidays_pkey PRIMARY KEY (id),
  constraint trainer_holidays_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.lessons (
  id uuid default gen_random_uuid() not null,
  trainer_id uuid,
  member_id uuid not null,
  start_at timestamp with time zone not null,
  duration_min integer default 50 not null,
  kind text default 'PT'::text not null,
  memo text,
  status text default 'scheduled'::text not null,
  created_at timestamp with time zone default now() not null,
  session_no integer,
  constraint lessons_pkey PRIMARY KEY (id),
  constraint lessons_member_id_fkey FOREIGN KEY (member_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint lessons_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint lessons_status_check CHECK ((status = ANY (ARRAY['scheduled'::text, 'done'::text, 'cancelled'::text, 'noshow'::text])))
);

create table public.pt_packages (
  member_id uuid not null,
  trainer_id uuid,
  total integer,
  updated_at timestamp with time zone default now() not null,
  mem_start date,
  mem_end date,
  constraint pt_packages_pkey PRIMARY KEY (member_id),
  constraint pt_packages_member_id_fkey FOREIGN KEY (member_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint pt_packages_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES auth.users(id) ON DELETE SET NULL,
  constraint pt_packages_total_check CHECK ((total >= 0))
);

create table public.pt_payments (
  id uuid default gen_random_uuid() not null,
  member_id uuid not null,
  trainer_id uuid,
  paid_at date not null,
  pt_count integer default 0 not null,
  mem_start date,
  mem_end date,
  note text,
  created_at timestamp with time zone default now() not null,
  use_first boolean default false not null,
  past boolean default false not null, -- 앱을 쓰기 전에 다 쓴 지난 회원권 (남은 횟수·차감에서 제외)
  constraint pt_payments_pkey PRIMARY KEY (id),
  constraint pt_payments_member_id_fkey FOREIGN KEY (member_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint pt_payments_trainer_id_fkey FOREIGN KEY (trainer_id) REFERENCES auth.users(id) ON DELETE SET NULL
);

create table public.inquiries (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  author_name text,
  kind text default '문의'::text not null,
  body text not null,
  device text,
  page text,
  status text default 'new'::text not null,
  created_at timestamp with time zone default now() not null,
  constraint inquiries_pkey PRIMARY KEY (id),
  constraint inquiries_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint inquiries_body_check CHECK (((char_length(body) >= 1) AND (char_length(body) <= 2000))),
  constraint inquiries_status_check CHECK ((status = ANY (ARRAY['new'::text, 'done'::text])))
);

create table public.app_errors (
  id uuid default gen_random_uuid() not null,
  created_at timestamp with time zone default now() not null,
  user_id uuid default auth.uid() not null,
  version text,
  kind text,
  message text,
  stack text,
  page text,
  device text,
  constraint app_errors_pkey PRIMARY KEY (id),
  constraint app_errors_user_fk FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

create table public.app_events (
  id uuid default gen_random_uuid() not null,
  created_at timestamp with time zone default now() not null,
  user_id uuid default auth.uid() not null,
  version text,
  event text not null,
  tab text,
  sid text,
  constraint app_events_pkey PRIMARY KEY (id),
  constraint app_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 모든 표에 행 단위 접근 제어(RLS)가 켜져 있어요.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- ---------- 색인 ----------
CREATE INDEX app_errors_created_idx ON public.app_errors USING btree (created_at DESC);
CREATE INDEX app_errors_user_id_idx ON public.app_errors USING btree (user_id);
CREATE INDEX app_events_user_created ON public.app_events USING btree (user_id, created_at DESC);
CREATE INDEX body_logs_user_id_log_date_idx ON public.body_logs USING btree (user_id, log_date);
CREATE INDEX cycle_logs_user_id_start_date_idx ON public.cycle_logs USING btree (user_id, start_date);
CREATE INDEX ddays_user_id_idx ON public.ddays USING btree (user_id);
CREATE INDEX inquiries_created_idx ON public.inquiries USING btree (created_at DESC);
CREATE INDEX inquiries_user_id_idx ON public.inquiries USING btree (user_id);
CREATE INDEX lessons_member_idx ON public.lessons USING btree (member_id, start_at);
CREATE INDEX lessons_trainer_idx ON public.lessons USING btree (trainer_id, start_at);
CREATE INDEX meal_logs_user_id_log_date_idx ON public.meal_logs USING btree (user_id, log_date);
CREATE INDEX pt_packages_trainer_id_idx ON public.pt_packages USING btree (trainer_id);
CREATE INDEX pt_payments_member_idx ON public.pt_payments USING btree (member_id, paid_at);
CREATE INDEX pt_payments_trainer_id_idx ON public.pt_payments USING btree (trainer_id);
CREATE UNIQUE INDEX pt_payments_use_first_uq ON public.pt_payments USING btree (member_id) WHERE use_first; -- 우선 사용 수업권은 회원당 하나
CREATE INDEX push_subscriptions_user_idx ON public.push_subscriptions USING btree (user_id);
CREATE INDEX trainer_links_trainer_id_idx ON public.trainer_links USING btree (trainer_id);
CREATE INDEX trainer_notes_author_id_idx ON public.trainer_notes USING btree (author_id);
CREATE INDEX trainer_notes_member_idx ON public.trainer_notes USING btree (member_id, note_date);
CREATE INDEX workout_cardio_user_id_idx ON public.workout_cardio USING btree (user_id);
CREATE INDEX workout_cardio_workout_idx ON public.workout_cardio USING btree (workout_id);
CREATE UNIQUE INDEX workout_logs_ext_uq ON public.workout_logs USING btree (user_id, ext_id) WHERE (ext_id IS NOT NULL);
CREATE INDEX workout_logs_user_id_log_date_idx ON public.workout_logs USING btree (user_id, log_date);
CREATE INDEX workout_media_user_idx ON public.workout_media USING btree (user_id);
CREATE INDEX workout_media_workout_idx ON public.workout_media USING btree (workout_id);
CREATE INDEX workout_sets_user_id_idx ON public.workout_sets USING btree (user_id);
CREATE INDEX workout_sets_workout_idx ON public.workout_sets USING btree (workout_id);

-- ---------- 함수 ----------
-- 권한 판단용 함수들은 RLS 정책 안에서 쓰여서 authenticated가 실행할 수 있어야 해요.

CREATE OR REPLACE FUNCTION public.is_demo(u uuid) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select coalesce((select is_demo from public.profiles where id = u), false)
$function$;

CREATE OR REPLACE FUNCTION public.is_staff() RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('trainer','admin'))
$function$;

-- 회원이 동의(staff_consent)했고, 관리자이거나 코드로 연결된(trainer_links active) 담당 트레이너면 보기·수정 가능
-- 샘플 계정은 모든 트레이너가 볼 수 있어요. (보기와 수정 함수 본문이 지금은 같아요. _text는 저장소 폴더 이름용)
CREATE OR REPLACE FUNCTION public.staff_can_view(owner uuid) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.profiles s, public.profiles o
    where s.id = auth.uid() and o.id = owner and o.staff_consent
      and (s.role = 'admin'
        or (s.role = 'trainer' and (o.is_demo or exists (
          select 1 from public.trainer_links l
          where l.member_id = o.id and l.trainer_id = s.id and l.status = 'active'))))
  )
$function$;

CREATE OR REPLACE FUNCTION public.staff_can_edit(owner uuid) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.profiles s, public.profiles o
    where s.id = auth.uid() and o.id = owner and o.staff_consent
      and (s.role = 'admin'
        or (s.role = 'trainer' and (o.is_demo or exists (
          select 1 from public.trainer_links l
          where l.member_id = o.id and l.trainer_id = s.id and l.status = 'active'))))
  )
$function$;

CREATE OR REPLACE FUNCTION public.staff_can_view_text(owner text) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.profiles s, public.profiles o
    where s.id = auth.uid() and o.id::text = owner and o.staff_consent
      and (s.role = 'admin'
        or (s.role = 'trainer' and (o.is_demo or exists (
          select 1 from public.trainer_links l
          where l.member_id = o.id and l.trainer_id = s.id and l.status = 'active'))))
  )
$function$;

CREATE OR REPLACE FUNCTION public.staff_can_edit_text(owner text) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.profiles s, public.profiles o
    where s.id = auth.uid() and o.id::text = owner and o.staff_consent
      and (s.role = 'admin'
        or (s.role = 'trainer' and (o.is_demo or exists (
          select 1 from public.trainer_links l
          where l.member_id = o.id and l.trainer_id = s.id and l.status = 'active'))))
  )
$function$;

-- 초대 코드로 연결된 트레이너의 영역별(몸·식사·운동·주기) 보기 권한
CREATE OR REPLACE FUNCTION public.can_view(owner uuid, kind text) RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.trainer_links l
    where l.member_id = owner
      and l.trainer_id = auth.uid()
      and l.status = 'active'
      and case kind
        when 'body' then l.share_body
        when 'meals' then l.share_meals
        when 'workouts' then l.share_workouts
        when 'cycle' then l.share_cycle
        else false end
  )
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
begin
  insert into public.profiles (id, display_name, role, gender, staff_consent, staff_edit_ok)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'display_name',''), '회원'),
    case when exists (select 1 from public.trainer_emails te where lower(te.email) = lower(new.email)) then 'trainer' else 'member' end,
    case when new.raw_user_meta_data->>'gender' in ('female','male') then new.raw_user_meta_data->>'gender' else null end,
    case when new.raw_user_meta_data->>'staff_consent' = 'true' then true else false end,
    case when new.raw_user_meta_data->>'staff_edit_ok' = 'true' then true else false end
  );
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.link_trainer(code text) RETURNS uuid
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare t uuid; l uuid;
begin
  select id into t from public.profiles where role = 'trainer' and invite_code = upper(trim(code));
  if t is null then raise exception '초대 코드를 찾을 수 없어요'; end if;
  insert into public.trainer_links (member_id, trainer_id) values (auth.uid(), t)
  on conflict (member_id, trainer_id) do update set status = 'active'
  returning id into l;
  update public.profiles set staff_consent = true, staff_edit_ok = true where id = auth.uid();
  return l;
end $function$;

CREATE OR REPLACE FUNCTION public.check_ot_limit() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare n int; ms timestamptz; me timestamptz;
begin
  if new.kind = 'OT' and new.status <> 'cancelled' then
    ms := date_trunc('month', new.start_at at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
    me := (date_trunc('month', new.start_at at time zone 'Asia/Seoul') + interval '1 month') at time zone 'Asia/Seoul';
    select count(*) into n from public.lessons
      where member_id = new.member_id and kind = 'OT' and status <> 'cancelled'
        and start_at >= ms and start_at < me and id <> new.id;
    if n >= 2 then raise exception 'OT는 한 달에 2회까지만 등록할 수 있어요'; end if;
  end if;
  return new;
end $function$;

-- 고친 사람·시간은 서버가 채워요 (앱이 보낸 값은 무시)
CREATE OR REPLACE FUNCTION public.exercise_notes_stamp() RETURNS trigger
 LANGUAGE plpgsql SET search_path TO ''
AS $function$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $function$;
revoke execute on function public.exercise_notes_stamp() from public, anon, authenticated;
CREATE TRIGGER exercise_notes_stamp BEFORE INSERT OR UPDATE ON public.exercise_notes FOR EACH ROW EXECUTE FUNCTION public.exercise_notes_stamp();


-- 회원 탈퇴: 나머지 표는 auth.users 삭제 시 ON DELETE CASCADE로 같이 지워져요.
-- (사진 파일은 앱이 이 함수를 부르기 전에 식사 사진·운동 사진·영상 폴더에서 먼저 지워요, v1.5.1)
CREATE OR REPLACE FUNCTION public.delete_my_account() RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  delete from public.workout_sets   where user_id = uid;
  delete from public.workout_cardio where user_id = uid;
  delete from public.user_exercises where user_id = uid;
  delete from public.workout_logs   where user_id = uid;
  delete from public.meal_logs      where user_id = uid;
  delete from public.body_logs      where user_id = uid;
  delete from public.cycle_logs     where user_id = uid;
  delete from public.goals          where user_id = uid;
  delete from public.ddays          where user_id = uid;
  delete from public.lessons        where member_id = uid;
  delete from public.trainer_links  where member_id = uid;
  delete from public.profiles       where id = uid;
  delete from auth.users            where id = uid;
end $function$;

-- 애플 건강 단축어 연동용 개인 토큰
CREATE OR REPLACE FUNCTION public.get_health_token() RETURNS text
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare t text;
begin
  if auth.uid() is null then raise exception '로그인이 필요해요'; end if;
  select token into t from public.health_tokens where user_id = auth.uid();
  if t is null then
    t := replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
    insert into public.health_tokens (user_id, token) values (auth.uid(), t);
  end if;
  return t;
end $function$;

CREATE OR REPLACE FUNCTION public.rotate_health_token() RETURNS text
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare t text;
begin
  if auth.uid() is null then raise exception '로그인이 필요해요'; end if;
  t := replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
  insert into public.health_tokens (user_id, token) values (auth.uid(), t)
  on conflict (user_id) do update set token = excluded.token, created_at = now();
  return t;
end $function$;

-- 알림 서버 함수가 쓰는 비밀 값 (값 자체는 vault에만 있어요. service_role만 실행)
CREATE OR REPLACE FUNCTION public.push_secrets() RETURNS jsonb
 LANGUAGE sql SECURITY DEFINER SET search_path TO ''
AS $function$
  select jsonb_object_agg(name, decrypted_secret) from vault.decrypted_secrets where name in ('vapid_private','cron_secret')
$function$;

-- 샘플 초기화: 트레이너·관리자만 실행 (2026-12-05)
CREATE OR REPLACE FUNCTION public.reset_demo() RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
begin
  if not exists (select 1 from public.profiles s where s.id = auth.uid() and s.role in ('trainer','admin')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  perform public.reset_demo_impl();
end $function$;

CREATE OR REPLACE FUNCTION public.reset_demo_impl() RETURNS void
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare u uuid; d date := (now() at time zone 'Asia/Seoul')::date; i int; w uuid; k int; st timestamptz; mn int; ex text;
begin
  for u in select id from public.profiles where is_demo loop
    delete from public.workout_sets where user_id = u;
    delete from public.workout_cardio where user_id = u;
    delete from public.workout_logs where user_id = u;
    delete from public.meal_logs where user_id = u;
    delete from public.body_logs where user_id = u;
    delete from public.sleep_logs where user_id = u;
    delete from public.cycle_logs where user_id = u;
    delete from public.lessons where member_id = u;
    delete from public.goals where user_id = u;

    insert into public.goals (user_id, carb_g, protein_g, fat_g, target_weight) values (u, 200, 110, 50, 58);

    for i in 0..13 loop
      insert into public.meal_logs (user_id, log_date, meal_type, name, calories, carb_g, protein_g, fat_g, amount) values
        (u, d-i, '아침', '그릭요거트볼 (요거트 + 바나나 + 블루베리)', 320, 42, 20, 8, '1그릇'),
        (u, d-i, '점심', case when i%2=0 then '닭가슴살 샐러드' else '현미밥 + 불고기' end, case when i%2=0 then 420 else 560 end, case when i%2=0 then 30 else 70 end, case when i%2=0 then 38 else 28 end, case when i%2=0 then 14 else 16 end, case when i%2=0 then '1접시' else '1인분' end),
        (u, d-i, '저녁', case when i%3=0 then '연어 스테이크 + 고구마' else '두부 계란 볶음밥' end, 520, 55, 34, 16, '1인분');
      if i%2=1 then
        insert into public.meal_logs (user_id, log_date, meal_type, name, calories, carb_g, protein_g, fat_g) values (u, d-i, '간식', '프로틴 쉐이크', 160, 6, 24, 3);
      end if;
      mn := 420 + (i%4)*15;
      st := ((d-i-1)::text || ' 23:30:00+09')::timestamptz;
      insert into public.sleep_logs (user_id, log_date, minutes, sleep_start, sleep_end, source)
      values (u, d-i, mn, st, st + make_interval(mins => mn + 15), 'manual');
    end loop;

    for i in 0..6 loop
      insert into public.body_logs (user_id, log_date, weight, muscle_mass, body_fat_mass)
      values (u, d - i*2, round((60.8 + i*0.15)::numeric,1), round((24.6 - i*0.05)::numeric,1), round((15.2 + i*0.1)::numeric,1));
    end loop;

    for k in 0..4 loop
      w := gen_random_uuid();
      ex := case k%3 when 0 then '스쿼트' when 1 then '랫 풀 다운' else '벤치프레스' end;
      insert into public.workout_logs (id, user_id, log_date, kinds, categories, parts, main_exercise, calories, condition)
      values (w, u, d - k*2, array['웨이트'], array[case when k%2=0 then 'PT' else '개인 운동' end],
              array[case k%3 when 0 then '하체' when 1 then '등' else '가슴' end], ex, 280 + k*10, '상');
      for i in 1..4 loop
        insert into public.workout_sets (workout_id, user_id, exercise, set_no, weight_kg, reps)
        values (w, u, ex, i, 30 + i*5 + k, 12 - i);
      end loop;
      insert into public.workout_cardio (workout_id, user_id, name, intensity, duration_min, calories, duration_sec)
      values (w, u, '러닝머신', '중', 15, 120, 900);
    end loop;

    insert into public.cycle_logs (user_id, start_date, end_date, flow, pain, painkiller) values (u, d - 20, d - 15, 'medium', 2, false);

    insert into public.lessons (member_id, start_at, duration_min, kind, status, session_no) values
      (u, ((d+1)::text || ' 19:00:00+09')::timestamptz, 60, 'PT', 'scheduled', 8),
      (u, ((d+4)::text || ' 19:00:00+09')::timestamptz, 60, 'PT', 'scheduled', 9),
      (u, ((d-2)::text || ' 19:00:00+09')::timestamptz, 60, 'PT', 'done', 7);
  end loop;
end $function$;

-- 함수 실행 권한: 아래 함수만 authenticated가 실행해요. 나머지는 service_role만.
--   can_view, delete_my_account, get_health_token, is_demo, is_staff, link_trainer,
--   reset_demo, rotate_health_token, staff_can_edit, staff_can_edit_text,
--   staff_can_view, staff_can_view_text
-- service_role 전용: check_ot_limit, handle_new_user, push_secrets, reset_demo_impl
-- (anon과 public에서는 모든 함수의 실행 권한을 뺐어요)

-- 운동일지 자동 저장 (v1.5.0, 2026-12-16): 판 번호(rev) 올리기 트리거 함수와 한 번에 저장 함수
create or replace function public.workout_logs_bump() returns trigger
language plpgsql set search_path = public as $$
begin
  new.rev := old.rev + 1;
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;
-- 일지 한 개(기록·세트·유산소)를 한 번에 저장해요. 다른 기기가 먼저 바꿨으면(rev 다름) 저장하지 않고 알려 줘요.
-- 권한은 부르는 사람 기준(security invoker)이라 기존 RLS 규칙이 그대로 적용돼요.
create or replace function public.save_workout(p_id uuid, p_user uuid, p_date date, p_rev integer,
  p_log jsonb, p_sets jsonb, p_cardio jsonb) returns jsonb
language plpgsql security invoker set search_path = public as $$
declare cur public.workout_logs; r public.workout_logs; nrev integer;
begin
  select * into cur from public.workout_logs where id = p_id for update;
  if not found then
    if coalesce(p_rev, 0) <> 0 then return jsonb_build_object('ok', false, 'gone', true); end if;
    insert into public.workout_logs(id, user_id, log_date) values (p_id, p_user, p_date) returning * into cur;
  elsif cur.rev <> coalesce(p_rev, 0) then
    return jsonb_build_object('ok', false, 'rev', cur.rev);
  end if;
  r := jsonb_populate_record(cur, coalesce(p_log, '{}'::jsonb));
  update public.workout_logs set kinds = coalesce(r.kinds, '{}'), categories = coalesce(r.categories, '{}'),
    parts = coalesce(r.parts, '{}'), main_exercise = r.main_exercise, calories = coalesce(r.calories, 0),
    condition = r.condition, notes = r.notes, duration_min = r.duration_min, duration_sec = r.duration_sec,
    avg_hr = r.avg_hr, effort = r.effort, distance_km = r.distance_km, start_at = r.start_at
  where id = p_id returning rev into nrev;
  delete from public.workout_sets where workout_id = p_id;
  insert into public.workout_sets(workout_id, user_id, exercise, set_no, drop_no, weight_kg, reps, note, created_at)
  select p_id, cur.user_id, e.j->>'exercise', coalesce((e.j->>'set_no')::int, 1), coalesce((e.j->>'drop_no')::int, 0),
    (e.j->>'weight_kg')::numeric, (e.j->>'reps')::int, e.j->>'note', now() + e.o * interval '1 millisecond'
  from jsonb_array_elements(coalesce(p_sets, '[]'::jsonb)) with ordinality as e(j, o);
  delete from public.workout_cardio where workout_id = p_id;
  insert into public.workout_cardio(workout_id, user_id, name, intensity, duration_min, duration_sec, calories, created_at)
  select p_id, cur.user_id, e.j->>'name', e.j->>'intensity', (e.j->>'duration_min')::numeric, (e.j->>'duration_sec')::int,
    (e.j->>'calories')::int, now() + e.o * interval '1 millisecond'
  from jsonb_array_elements(coalesce(p_cardio, '[]'::jsonb)) with ordinality as e(j, o);
  return jsonb_build_object('ok', true, 'rev', nrev);
end $$;
-- save_workout은 authenticated만 실행, workout_logs_bump는 트리거 전용

-- ---------- 트리거 ----------
CREATE TRIGGER lessons_ot_limit BEFORE INSERT OR UPDATE ON public.lessons FOR EACH ROW EXECUTE FUNCTION public.check_ot_limit();
CREATE TRIGGER workout_logs_bump BEFORE UPDATE ON public.workout_logs FOR EACH ROW EXECUTE FUNCTION public.workout_logs_bump();
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------- 실시간 반영 (Realtime) ----------
-- 다른 기기에서 운동 기록을 바꾸면 바로 알려 줘요. 받는 쪽에도 RLS가 그대로 적용돼요.
alter publication supabase_realtime add table public.workout_logs;

-- ---------- 접근 정책 (RLS) ----------

-- (1) 기본 기록 표: 같은 모양의 정책을 써요. 새 기록 표도 이 모양을 따라요 (Rules 3장).
--   - 본인(user_id = auth.uid()) 또는 동의한 트레이너(staff_can_edit)가 쓰고 고치고 지워요.
--   - 보기는 위에 더해 staff_can_view, 그리고 표마다 정해진 영역의 can_view.
--   - 샘플 계정(is_demo)의 기록은 RESTRICTIVE 정책으로 쓰기·고치기·지우기를 막아요.
do $$
declare r record; v text;
begin
  for r in select * from (values
    -- 표 이름,          보기에 더하는 조건
    ('body_logs',      'OR staff_can_view(user_id) OR can_view(user_id, ''body'')'),
    ('cycle_logs',     'OR staff_can_view(user_id) OR can_view(user_id, ''cycle'')'),
    ('exercise_notes', 'OR staff_can_view(user_id) OR can_view(user_id, ''workouts'')'),
    ('ddays',          'OR staff_can_view(user_id) OR can_view(user_id, ''body'')'),
    ('goals',          'OR staff_can_view(user_id) OR can_view(user_id, ''body'')'),
    ('meal_logs',      'OR staff_can_view(user_id) OR can_view(user_id, ''meals'')'),
    ('sleep_logs',     'OR staff_can_view(user_id)'),
    ('user_exercises', ''),
    ('workout_cardio', 'OR staff_can_view(user_id) OR can_view(user_id, ''workouts'')'),
    ('workout_logs',   'OR staff_can_view(user_id) OR can_view(user_id, ''workouts'')'),
    ('workout_media',  'OR staff_can_view(user_id) OR can_view(user_id, ''workouts'')'),
    ('workout_sets',   'OR staff_can_view(user_id) OR can_view(user_id, ''workouts'')')
  ) as x(tbl, extra) loop
    v := '(user_id = (select auth.uid())) OR staff_can_edit(user_id)';
    execute format('create policy rw_select on public.%I for select to authenticated using (%s %s)', r.tbl, v, r.extra);
    execute format('create policy rw_insert on public.%I for insert to authenticated with check (%s)', r.tbl, v);
    execute format('create policy rw_update on public.%I for update to authenticated using (%s) with check (%s)', r.tbl, v, v);
    execute format('create policy rw_delete on public.%I for delete to authenticated using (%s)', r.tbl, v);
    execute format('create policy demo_ro_ins on public.%I as restrictive for insert to authenticated with check (not is_demo(user_id))', r.tbl);
    execute format('create policy demo_ro_upd on public.%I as restrictive for update to authenticated using (not is_demo(user_id)) with check (not is_demo(user_id))', r.tbl);
    execute format('create policy demo_ro_del on public.%I as restrictive for delete to authenticated using (not is_demo(user_id))', r.tbl);
  end loop;
end $$;

-- (2) 운동 분할 (to public이지만 auth.uid() 조건이라 로그인한 사람만 해당돼요)
create policy rt_select on public.user_routines for select to public
  using (((user_id = (select auth.uid())) OR staff_can_edit(user_id) OR staff_can_view(user_id) OR can_view(user_id, 'workouts')));
create policy rt_insert on public.user_routines for insert to public
  with check ((((user_id = (select auth.uid())) OR staff_can_edit(user_id)) AND (NOT is_demo(user_id))));
create policy rt_update on public.user_routines for update to public
  using ((((user_id = (select auth.uid())) OR staff_can_edit(user_id)) AND (NOT is_demo(user_id))))
  with check ((((user_id = (select auth.uid())) OR staff_can_edit(user_id)) AND (NOT is_demo(user_id))));
create policy rt_delete on public.user_routines for delete to public
  using ((((user_id = (select auth.uid())) OR staff_can_edit(user_id)) AND (NOT is_demo(user_id))));

-- (3) 본인만 쓰는 표
create policy own_all on public.user_foods for all to authenticated
  using ((user_id = (select auth.uid()))) with check ((user_id = (select auth.uid())));
create policy own_all on public.notif_prefs for all to authenticated
  using ((user_id = (select auth.uid())))
  with check (((user_id = (select auth.uid())) AND (NOT is_demo((select auth.uid())))));
create policy own_all on public.push_subscriptions for all to authenticated
  using ((user_id = (select auth.uid())))
  with check (((user_id = (select auth.uid())) AND (NOT is_demo((select auth.uid())))));
create policy own_read on public.health_tokens for select to authenticated
  using ((user_id = (select auth.uid())));
-- push_log, trainer_emails: 정책 없음 = 앱에서는 못 읽고 서버(service_role)만 써요.

-- (4) 프로필
create policy profile_select on public.profiles for select to authenticated
  using (((EXISTS (SELECT 1 FROM trainer_links l WHERE ((l.trainer_id = profiles.id) AND (l.member_id = (select auth.uid())) AND (l.status = 'active'))))
    OR (id = (select auth.uid()))
    OR (EXISTS (SELECT 1 FROM trainer_links l WHERE ((l.member_id = profiles.id) AND (l.trainer_id = (select auth.uid())) AND (l.status = 'active'))))
    OR ((role = 'member') AND staff_can_view(id))));
create policy profile_own_update on public.profiles for update to authenticated
  using ((id = (select auth.uid()))) with check ((id = (select auth.uid())));

-- (5) 트레이너 연결과 메모, 휴무일
create policy link_read on public.trainer_links for select to authenticated
  using (((member_id = (select auth.uid())) OR (trainer_id = (select auth.uid()))));
create policy link_member_update on public.trainer_links for update to authenticated
  using ((member_id = (select auth.uid()))) with check ((member_id = (select auth.uid())));
create policy link_member_delete on public.trainer_links for delete to authenticated
  using ((member_id = (select auth.uid())));

create policy note_select on public.trainer_notes for select to authenticated
  using (((member_id = (select auth.uid())) OR (author_id = (select auth.uid())) OR staff_can_view(member_id)));
create policy note_staff_insert on public.trainer_notes for insert to authenticated
  with check (((author_id = (select auth.uid())) AND (staff_can_view(member_id) OR (EXISTS (SELECT 1 FROM trainer_links l
    WHERE ((l.trainer_id = (select auth.uid())) AND (l.member_id = trainer_notes.member_id) AND (l.status = 'active')))))));
create policy note_author_update on public.trainer_notes for update to authenticated
  using ((author_id = (select auth.uid()))) with check ((author_id = (select auth.uid())));
create policy note_author_delete on public.trainer_notes for delete to authenticated
  using ((author_id = (select auth.uid())));

create policy hol_own on public.trainer_holidays for all to authenticated
  using (((trainer_id = (select auth.uid())) AND (EXISTS (SELECT 1 FROM profiles p WHERE ((p.id = (select auth.uid())) AND (p.role = ANY (ARRAY['trainer', 'admin'])))))))
  with check (((trainer_id = (select auth.uid())) AND (EXISTS (SELECT 1 FROM profiles p WHERE ((p.id = (select auth.uid())) AND (p.role = ANY (ARRAY['trainer', 'admin'])))))));

-- (6) 수업: 본인 개인 일정(trainer_id 없음), 동의한 트레이너, 연결된 담당 트레이너
create policy lesson_select on public.lessons for select to authenticated
  using ((((member_id = (select auth.uid())) AND (trainer_id IS NULL)) OR staff_can_edit(member_id)
    OR ((trainer_id = (select auth.uid())) AND (EXISTS (SELECT 1 FROM trainer_links l WHERE ((l.trainer_id = lessons.trainer_id) AND (l.member_id = lessons.member_id) AND (l.status = 'active')))))
    OR (EXISTS (SELECT 1 FROM trainer_links l WHERE ((l.trainer_id = (select auth.uid())) AND (l.member_id = lessons.member_id) AND (l.status = 'active'))))
    OR (member_id = (select auth.uid())) OR staff_can_view(member_id)));
do $$ declare c text :=
  '((member_id = (select auth.uid())) AND (trainer_id IS NULL)) OR staff_can_edit(member_id)
   OR ((trainer_id = (select auth.uid())) AND (EXISTS (SELECT 1 FROM trainer_links l WHERE ((l.trainer_id = lessons.trainer_id) AND (l.member_id = lessons.member_id) AND (l.status = ''active'')))))';
begin
  execute format('create policy lesson_insert on public.lessons for insert to authenticated with check (%s)', c);
  execute format('create policy lesson_update on public.lessons for update to authenticated using (%s) with check (%s)', c, c);
  execute format('create policy lesson_delete on public.lessons for delete to authenticated using (%s)', c);
  execute 'create policy demo_ro_ins on public.lessons as restrictive for insert to authenticated with check (not is_demo(member_id))';
  execute 'create policy demo_ro_upd on public.lessons as restrictive for update to authenticated using (not is_demo(member_id)) with check (not is_demo(member_id))';
  execute 'create policy demo_ro_del on public.lessons as restrictive for delete to authenticated using (not is_demo(member_id))';
end $$;

-- (7) PT 패키지와 결제: 회원은 보기만, 동의한 트레이너와 연결된 담당 트레이너가 관리
do $$
declare t text; p text; c text;
begin
  for t, p in select * from (values ('pt_packages','pt'), ('pt_payments','pay')) x loop
    c := format('staff_can_edit(member_id) OR (EXISTS (SELECT 1 FROM trainer_links l WHERE ((l.trainer_id = (select auth.uid())) AND (l.member_id = %I.member_id) AND (l.status = ''active''))))', t);
    execute format('create policy %I on public.%I for select to authenticated using ((member_id = (select auth.uid())) OR staff_can_view(member_id) OR %s)', p||'_select', t, c);
    execute format('create policy %I on public.%I for insert to authenticated with check (%s)', p||'_insert', t, c);
    execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', p||'_update', t, c, c);
    execute format('create policy %I on public.%I for delete to authenticated using (%s)', p||'_delete', t, c);
  end loop;
end $$;

-- (8) 문의
create policy inq_read on public.inquiries for select to authenticated
  using (((user_id = (select auth.uid())) OR is_staff()));
create policy inq_insert on public.inquiries for insert to authenticated
  with check (((user_id = (select auth.uid())) AND (NOT is_demo((select auth.uid())))));
create policy inq_update on public.inquiries for update to authenticated
  using (is_staff()) with check (is_staff());
create policy inq_delete on public.inquiries for delete to authenticated
  using (is_staff());

-- (9) 오류 기록과 사용 기록: 누구나 자기 것만 남기고, 관리자만 보고 지워요
do $$
declare t text; p text;
begin
  for t, p in select * from (values ('app_errors','ae'), ('app_events','ev')) x loop
    execute format('create policy %I on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', p||'_insert', t);
    execute format('create policy %I on public.%I for select to authenticated using (EXISTS (SELECT 1 FROM profiles p WHERE p.id = (select auth.uid()) AND p.role = ''admin''))', p||'_read', t);
    execute format('create policy %I on public.%I for delete to authenticated using (EXISTS (SELECT 1 FROM profiles p WHERE p.id = (select auth.uid()) AND p.role = ''admin''))', p||'_delete', t);
  end loop;
end $$;

-- ---------- 파일 저장소 (Storage) ----------
-- 버킷: meal-photos(비공개), workout-media(비공개). 파일 경로 첫 폴더 = 회원 id.
insert into storage.buckets (id, name, public) values ('meal-photos','meal-photos',false), ('workout-media','workout-media',false)
  on conflict (id) do nothing;

create policy meal_photos_own on storage.objects for all to authenticated
  using (((bucket_id = 'meal-photos') AND ((storage.foldername(name))[1] = (auth.uid())::text)))
  with check (((bucket_id = 'meal-photos') AND ((storage.foldername(name))[1] = (auth.uid())::text)));
create policy meal_photos_staff_read on storage.objects for select to authenticated
  using (((bucket_id = 'meal-photos') AND staff_can_view_text((storage.foldername(name))[1])));
create policy meal_photos_staff_write on storage.objects for all to authenticated
  using (((bucket_id = 'meal-photos') AND staff_can_edit_text((storage.foldername(name))[1])))
  with check (((bucket_id = 'meal-photos') AND staff_can_edit_text((storage.foldername(name))[1])));
create policy meal_photos_trainer_read on storage.objects for select to authenticated
  using (((bucket_id = 'meal-photos') AND (EXISTS (SELECT 1 FROM trainer_links l
    WHERE ((l.trainer_id = auth.uid()) AND (l.status = 'active') AND l.share_meals AND ((l.member_id)::text = (storage.foldername(objects.name))[1]))))));

create policy workout_media_own on storage.objects for all to public
  using (((bucket_id = 'workout-media') AND ((storage.foldername(name))[1] = (auth.uid())::text)))
  with check (((bucket_id = 'workout-media') AND ((storage.foldername(name))[1] = (auth.uid())::text)));
create policy workout_media_staff_read on storage.objects for select to public
  using (((bucket_id = 'workout-media') AND staff_can_view_text((storage.foldername(name))[1])));
create policy workout_media_staff_write on storage.objects for all to public
  using (((bucket_id = 'workout-media') AND staff_can_edit_text((storage.foldername(name))[1])))
  with check (((bucket_id = 'workout-media') AND staff_can_edit_text((storage.foldername(name))[1])));
create policy workout_media_trainer_read on storage.objects for select to public
  using (((bucket_id = 'workout-media') AND (EXISTS (SELECT 1 FROM trainer_links l
    WHERE ((l.trainer_id = auth.uid()) AND (l.status = 'active') AND l.share_workouts AND ((l.member_id)::text = (storage.foldername(objects.name))[1]))))));

-- ---------- 정기 실행 (pg_cron) ----------
-- 비밀 값은 vault에 'vapid_private', 'cron_secret' 이름으로 따로 넣어요 (이 파일에는 없어요).
-- select vault.create_secret('<VAPID 개인키>', 'vapid_private', 'Web Push VAPID 개인키');
-- select vault.create_secret('<임의의 긴 문자열>', 'cron_secret', '알림 정기 실행 인증');
select cron.schedule('push-cron', '*/10 * * * *', $cron$
  select net.http_post(
    url := 'https://oxdnxbfwbicpueaunxgi.supabase.co/functions/v1/push-cron',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='cron_secret')),
    body := '{}'::jsonb
  );
$cron$);

-- ---------- 자동 백업 (v1.6.0, 2026-12-16) ----------
-- 매일 03:00(서울) 서버 함수 backup-cron이 기록 표 전체를 JSON 하나로 만들어 비공개 저장소 backups에 넣어요.
-- daily/날짜.json 7일치, weekly/날짜.json(월요일) 4주치를 남기고 지워요. 결과는 backup_runs에 남고 관리자만 봐요.
-- 사진·영상 파일, 로그인 계정, health_tokens·push_subscriptions·push_log는 넣지 않아요.
insert into storage.buckets (id, name, public, file_size_limit) values ('backups','backups',false,52428800)
  on conflict (id) do nothing;
create policy backups_admin_read on storage.objects for select to authenticated
  using (bucket_id = 'backups' and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));

create table public.backup_runs (
  id bigint generated always as identity primary key,
  ran_at timestamptz not null default now(),
  ok boolean not null,
  file text,
  rows integer,
  bytes integer,
  error text
);
alter table public.backup_runs enable row level security;
create policy backup_runs_admin_read on public.backup_runs for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
revoke all on public.backup_runs from anon, authenticated;
grant select on public.backup_runs to authenticated;
create index backup_runs_ran_at_idx on public.backup_runs (ran_at desc);

select cron.schedule('daily-backup', '0 18 * * *', $cron$
  select net.http_post(
    url := 'https://oxdnxbfwbicpueaunxgi.supabase.co/functions/v1/backup-cron',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
$cron$);

-- ---------- 오래된 오류·사용 기록 지우기 (v1.6.1, 2026-12-16) ----------
-- 개인정보처리방침 3번: 오류 기록과 사용 기록은 1년이 지나면 자동으로 지워요. 매일 03:30(서울).
select cron.schedule('purge-old-logs', '30 18 * * *', $cron$
  delete from public.app_errors where created_at < now() - interval '1 year';
  delete from public.app_events where created_at < now() - interval '1 year';
  delete from public.notifications where (read_at is not null and read_at < now() - interval '30 days') or created_at < now() - interval '90 days';
$cron$);

import { createClient } from "npm:@supabase/supabase-js@2";

// 자동 백업: 매일 새벽 3시(서울)에 정기 실행이 불러요.
// 기록 표 전체를 JSON 파일 하나로 만들어 비공개 저장소(backups)에 넣고, 결과를 backup_runs 표에 남겨요.
// - daily/날짜.json 은 7일치, weekly/날짜.json(월요일 것)은 4주치만 남기고 지워요.
// - 사진·영상 파일과 로그인 계정(비밀번호)은 들어가지 않아요. 비밀 토큰 표(health_tokens)와 알림 구독 표도 빼요.
// - 관리자 화면의 "자동 백업 받기"로 최근 파일을 내려받을 수 있어요(관리자만 읽기 가능).
const TABLES = [
  "profiles", "goals", "ddays", "meal_logs", "workout_logs", "workout_sets", "workout_cardio", "body_logs",
  "sleep_logs", "cycle_logs", "user_exercises", "exercise_notes", "lessons", "pt_packages", "pt_payments", "trainer_links",
  "trainer_notes", "trainer_holidays", "trainer_emails", "notif_prefs", "inquiries", "user_routines",
  "workout_media", "user_foods", "app_errors", "app_events",
];
const BUCKET = "backups";
const KEEP_DAILY = 7, KEEP_WEEKLY = 28;
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8" } });
const kstDay = (ms: number) => new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);

Deno.serve(async (req: Request) => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: sec } = await sb.rpc("push_secrets");
  if (!sec || !sec.cron_secret || req.headers.get("x-cron-secret") !== sec.cron_secret) return J({ ok: false, error: "권한이 없어요" }, 401);

  const now = Date.now(), today = kstDay(now);
  const out: any = { app: "건강 기록", kind: "auto", exportedAt: new Date(now).toISOString(), note: "사진·영상 파일과 로그인 계정은 포함되지 않아요", tables: {}, counts: {}, errors: {} };
  let rows = 0;
  try {
    for (const t of TABLES) {
      const all: unknown[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from(t).select("*").range(from, from + 999);
        if (error) { out.errors[t] = error.message; break; }
        all.push(...data);
        if (data.length < 1000) break;
      }
      out.tables[t] = all; out.counts[t] = all.length; rows += all.length;
    }
    const body = new TextEncoder().encode(JSON.stringify(out));
    const file = `daily/${today}.json`;
    const up = await sb.storage.from(BUCKET).upload(file, body, { contentType: "application/json", upsert: true });
    if (up.error) throw new Error("저장 실패: " + up.error.message);
    // 월요일 것은 주간 보관함에도 한 부
    if (new Date(now + 9 * 3600 * 1000).getUTCDay() === 1) await sb.storage.from(BUCKET).upload(`weekly/${today}.json`, body, { contentType: "application/json", upsert: true });

    // 오래된 파일 정리
    const old: string[] = [];
    for (const [dir, keep] of [["daily", KEEP_DAILY], ["weekly", KEEP_WEEKLY]] as const) {
      const cut = kstDay(now - keep * 86400 * 1000);
      const { data: list } = await sb.storage.from(BUCKET).list(dir, { limit: 1000 });
      for (const f of list || []) if (/^\d{4}-\d{2}-\d{2}\.json$/.test(f.name) && f.name.slice(0, 10) < cut) old.push(`${dir}/${f.name}`);
    }
    if (old.length) await sb.storage.from(BUCKET).remove(old);

    const bad = Object.keys(out.errors);
    await sb.from("backup_runs").insert({ ok: bad.length === 0, file, rows, bytes: body.length, error: bad.length ? "못 읽은 표: " + bad.join(", ") : null });
    return J({ ok: bad.length === 0, file, rows, bytes: body.length, removed: old.length, errors: out.errors });
  } catch (e: any) {
    await sb.from("backup_runs").insert({ ok: false, rows, error: String(e && e.message || e).slice(0, 500) });
    return J({ ok: false, error: String(e && e.message || e) }, 500);
  }
});

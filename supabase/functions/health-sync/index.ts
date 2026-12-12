import { createClient } from "npm:@supabase/supabase-js@2";

const J = (o: any, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" } });

// ---- helpers start ----
const seoulDay = (ms: number) => new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);
const num = (v: any) => { const n = parseFloat(String(v ?? "").replace(",", ".").replace(/[^0-9.\-]/g, "")); return isNaN(n) ? null : n; };
// 날짜: ISO(+표준시 표기) / "2026. 11. 17. 오후 8:24" / "2026년 11월 17일 20:24" / "Nov 17, 2026 at 8:24 PM" 모두 읽어요. 시간대 표기가 없으면 한국 시간으로 봐요.
const MON: any = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const ts = (v: any) => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return v > 1e11 ? v : v * 1000;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s) && /(Z|[+-]\d{2}:?\d{2})$/.test(s)) { const t = Date.parse(s); return isNaN(t) ? null : t; }
  let y: any, mo: any, d: any;
  let m = s.match(/(\d{4})\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/);
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else {
    m = s.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/);
    if (!m) return null;
    mo = MON[m[1].toLowerCase()]; d = +m[2]; y = +m[3];
    if (!mo) return null;
  }
  let H = 0, M = 0, S = 0;
  const tm = s.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (tm) {
    H = +tm[1]; M = +tm[2]; S = +(tm[3] || 0);
    if (/오후|PM/i.test(s) && H < 12) H += 12;
    if (/오전|AM/i.test(s) && H === 12) H = 0;
  }
  return Date.UTC(y, mo - 1, d, H, M, S) - 9 * 3600 * 1000;
};
const isAsleep = (v: any) => !/awake|in\s*bed|깨어|깸|침대/i.test(String(v ?? ""));

function union(iv: number[][]) {
  iv = iv.filter((x) => x[1] > x[0]).sort((a, b) => a[0] - b[0]);
  const out: number[][] = [];
  for (const x of iv) {
    const l = out[out.length - 1];
    if (l && x[0] <= l[1]) l[1] = Math.max(l[1], x[1]);
    else out.push([x[0], x[1]]);
  }
  return out;
}

function mainSleep(samples: any[]) {
  const iv = union((samples || []).filter((s) => isAsleep(s.value)).map((s) => [ts(s.start), ts(s.end)] as any).filter((x: any) => x[0] != null && x[1] != null));
  if (!iv.length) return null;
  const sessions: { start: number; end: number; ms: number }[] = [];
  for (const x of iv) {
    const l = sessions[sessions.length - 1];
    if (l && x[0] - l.end <= 2 * 3600 * 1000) { l.end = x[1]; l.ms += x[1] - x[0]; }
    else sessions.push({ start: x[0], end: x[1], ms: x[1] - x[0] });
  }
  sessions.sort((a, b) => b.ms - a.ms);
  const m = sessions[0];
  return { start: m.start, end: m.end, minutes: Math.round(m.ms / 60000) };
}

// 운동 종류 → 앱의 종류 이름
function kindOf(t: any) {
  const s = String(t ?? "").toLowerCase();
  if (/strength|근력|웨이트|weight|resistance|functional|기능성/.test(s)) return "웨이트";
  if (/yoga|요가/.test(s)) return "요가";
  if (/pilates|필라테스/.test(s)) return "필라테스";
  if (/run|달리|walk|걷|hik|하이킹|등산|cycl|사이클|자전거|swim|수영|stair|스텝|계단|ellip|일립|row|로잉|cardio|hiit|dance|댄스|jump|줄넘기|mixed|kickbox|복싱|box/.test(s)) return "유산소";
  return "기타";
}
const energyKcal = (v: any) => { const n = num(v); if (n == null) return null; return /kj|킬로줄/i.test(String(v)) ? n / 4.184 : n; };
const distKm = (v: any) => { const n = num(v); if (n == null) return null; const s = String(v); if (/mi|마일/i.test(s) && !/km/i.test(s)) return n * 1.609344; if (/(^|[^k])m($|[^a-z])|미터/i.test(s) && !/km|킬로/i.test(s)) return n / 1000; return n; };
function durMin(w: any, st: number | null, en: number | null) {
  if (st != null && en != null && en > st) return Math.round((en - st) / 60000);
  const d = w.duration ?? w.time;
  if (d == null || d === "") return null;
  const s = String(d);
  if (s.includes(":")) { const p = s.split(":").map((x) => +x || 0); return Math.round(p.length === 3 ? p[0] * 60 + p[1] + p[2] / 60 : p[0] + p[1] / 60); }
  const n = num(d); if (n == null) return null;
  if (/sec|초/i.test(s)) return Math.round(n / 60);
  if (/h|시간/i.test(s) && !/분|min/i.test(s)) return Math.round(n * 60);
  return Math.round(n);
}
// ---- helpers end ----

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return J({ ok: true });
  if (req.method !== "POST") return J({ ok: false, error: "POST로 보내 주세요" }, 405);
  let b: any;
  try { b = await req.json(); } catch { return J({ ok: false, error: "JSON 형식이 아니에요" }, 400); }

  const token = String(b.token ?? req.headers.get("x-token") ?? "").trim();
  if (token.length < 32) return J({ ok: false, error: "토큰이 없거나 잘못됐어요" }, 401);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: t } = await sb.from("health_tokens").select("user_id").eq("token", token).maybeSingle();
  if (!t) return J({ ok: false, error: "토큰이 맞지 않아요. 앱에서 다시 복사해 주세요" }, 401);
  const uid = t.user_id;
  const res: any = { ok: true };

  if (b.weight != null && b.weight !== "") {
    const wo = typeof b.weight === "object";
    let kg = num(wo ? (b.weight.kg ?? b.weight.value) : b.weight);
    const unit = String((wo ? b.weight.unit : b.unit) ?? "").toLowerCase();
    if (kg != null && /lb|pound|파운드/.test(unit)) kg = kg * 0.45359237;
    const when = ts(wo ? b.weight.date : b.weight_date) ?? Date.now();
    if (kg == null || kg < 20 || kg > 300) res.weight = { saved: false, error: "체중 값이 이상해요 (" + JSON.stringify(b.weight) + ")" };
    else {
      kg = Math.round(kg * 10) / 10;
      const day = seoulDay(when);
      const { data: ex } = await sb.from("body_logs").select("id").eq("user_id", uid).eq("log_date", day).order("id").limit(1);
      const r = ex && ex.length
        ? await sb.from("body_logs").update({ weight: kg }).eq("id", ex[0].id)
        : await sb.from("body_logs").insert({ user_id: uid, log_date: day, weight: kg });
      res.weight = r.error ? { saved: false, error: r.error.message } : { saved: true, kg, date: day };
    }
  }

  if (Array.isArray(b.sleep) && b.sleep.length) {
    const m = mainSleep(b.sleep);
    if (!m || m.minutes < 30) res.sleep = { saved: false, error: "잠든 기록을 찾지 못했어요" };
    else {
      const day = seoulDay(m.end);
      const r = await sb.from("sleep_logs").upsert(
        { user_id: uid, log_date: day, minutes: m.minutes, sleep_start: new Date(m.start).toISOString(), sleep_end: new Date(m.end).toISOString(), source: "apple" },
        { onConflict: "user_id,log_date" });
      res.sleep = r.error ? { saved: false, error: r.error.message } : { saved: true, date: day, minutes: m.minutes };
    }
  }

  if (Array.isArray(b.workouts) && b.workouts.length) {
    const out: any = { created: 0, merged: 0, updated: 0, skipped: 0, errors: [] };
    for (const w of b.workouts.slice(0, 50)) {
      try {
        const st = ts(w.start ?? w.start_date), en = ts(w.end ?? w.end_date);
        if (st == null) { out.skipped++; out.errors.push("시작 시각을 읽지 못했어요: " + JSON.stringify(w.start ?? w.start_date)); continue; }
        const tname = String(w.type ?? w.name ?? w.workout ?? "").trim(), kind = kindOf(tname);
        const dur = durMin(w, st, en);
        const kcal = energyKcal(w.kcal ?? w.active_energy ?? w.energy ?? w.calories);
        const dist = distKm(w.distance), hr = num(w.hr ?? w.avg_hr ?? w.heart_rate), ef = num(w.effort);
        const f: any = {
          duration_min: dur != null && dur >= 0 && dur <= 1440 ? dur : null,
          avg_hr: hr != null && hr >= 20 && hr <= 260 ? Math.round(hr) : null,
          effort: ef != null && ef >= 1 && ef <= 10 ? Math.round(ef) : null,
          distance_km: dist != null && dist > 0 ? Math.round(dist * 100) / 100 : null,
          start_at: new Date(st).toISOString(),
        };
        const k = kcal != null && kcal >= 0 && kcal < 10000 ? Math.round(kcal) : null;
        const ext = st + "-" + kind, day = seoulDay(st);
        const fillNull = (row: any) => { const u: any = {}; for (const key of Object.keys(f)) if (row[key] == null && f[key] != null) u[key] = f[key]; if ((row.calories == null || row.calories === 0) && k != null) u.calories = k; return u; };

        const { data: hit } = await sb.from("workout_logs").select("*").eq("user_id", uid).eq("ext_id", ext).maybeSingle();
        if (hit) {
          const upd = hit.source === "apple" ? { ...f, ...(k != null ? { calories: k } : {}) } : fillNull(hit);
          if (Object.keys(upd).length) { const r = await sb.from("workout_logs").update(upd).eq("id", hit.id); if (r.error) throw r.error; }
          if (hit.source === "apple" && kind === "유산소") {
            await sb.from("workout_cardio").delete().eq("workout_id", hit.id);
            await sb.from("workout_cardio").insert({ workout_id: hit.id, user_id: uid, name: tname || "유산소", duration_sec: dur != null ? dur * 60 : null, duration_min: dur, calories: k });
          }
          out.updated++; continue;
        }
        if (kind === "웨이트") {
          const { data: man } = await sb.from("workout_logs").select("*").eq("user_id", uid).eq("log_date", day).is("ext_id", null).contains("kinds", ["웨이트"]).order("created_at").limit(1);
          if (man && man.length) {
            const r = await sb.from("workout_logs").update({ ...fillNull(man[0]), ext_id: ext }).eq("id", man[0].id);
            if (r.error) throw r.error;
            out.merged++; continue;
          }
        }
        const ins = await sb.from("workout_logs").insert({ user_id: uid, log_date: day, kinds: [kind], categories: ["개인 운동"], parts: [], main_exercise: "", calories: k ?? 0, source: "apple", ext_id: ext, ...f }).select("id").single();
        if (ins.error) throw ins.error;
        if (kind === "유산소") {
          const r = await sb.from("workout_cardio").insert({ workout_id: ins.data.id, user_id: uid, name: tname || "유산소", duration_sec: dur != null ? dur * 60 : null, duration_min: dur, calories: k });
          if (r.error) throw r.error;
        }
        out.created++;
      } catch (e: any) { out.skipped++; out.errors.push(String(e?.message ?? e).slice(0, 120)); }
    }
    res.workouts = out;
  }

  await sb.from("health_tokens").update({ last_sync: new Date().toISOString() }).eq("user_id", uid);
  return J(res);
});

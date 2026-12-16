import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

// 알림 서버: 10분마다 실행되어 (1) 아침·점심·저녁 식사 기록 알림 (2) 수업 하루 전 알림 (3) 트레이너 메모 알림 (4) 새 문의 알림(트레이너/관리자) (5) 오류 알림(관리자: 매일 9시 전날 요약, 1시간에 5건 넘으면 바로)을 보내요. 보낸 알림은 앱 안 알림함(notifications)에도 남겨요.
// 앱의 설정 화면에서 "테스트 알림"을 누르면 로그인한 본인에게만 테스트 알림을 보내요.
const VAPID_PUBLIC = "BCt_7likF-ePk24B-e8nXKeFZQk5sZP21psMMjqeCCP4ZgPV0yz_prTkEM7gm0XyQPPmbooJlhzQwPVg3puxgWY";
const SUBJECT = "https://gerthaloew.github.io/Health-log/";
const J = (o: any, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret" } });

// 식사 알림 종류: 켜짐 여부 컬럼, 시각 컬럼, 기본 시각, 끼니 이름
const MEALS = [
  { key: "meal_b", hk: "meal_hour_b", def: 9, type: "아침" },
  { key: "meal_l", hk: "meal_hour_l", def: 13, type: "점심" },
  { key: "meal", hk: "meal_hour", def: 20, type: "저녁" },
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return J({ ok: true });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: sec } = await sb.rpc("push_secrets");
  if (!sec || !sec.vapid_private) return J({ ok: false, error: "서버 설정이 없어요" }, 500);
  webpush.setVapidDetails(SUBJECT, VAPID_PUBLIC, sec.vapid_private);

  let body: any = {};
  try { body = await req.json(); } catch (_) {}

  const subsOf = async (uid: string) => (await sb.from("push_subscriptions").select("id,endpoint,p256dh,auth").eq("user_id", uid)).data || [];
  const send = async (uid: string, payload: any, inbox = true) => {
    let ok = 0;
    // 앱 안 알림함에 남기고, 안 읽은 개수를 아이콘 숫자(badge)로 같이 보내요
    if (inbox) {
      await sb.from("notifications").insert({ user_id: uid, kind: payload.kind || "", title: payload.title || "", body: payload.body || "", url: payload.url || "./" });
      const { count } = await sb.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", uid).is("read_at", null);
      if (typeof count === "number") payload = { ...payload, badge: count };
    }
    for (const s of await subsOf(uid)) {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 6 * 3600 });
        ok++;
      } catch (e: any) {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) await sb.from("push_subscriptions").delete().eq("id", s.id);
      }
    }
    return ok;
  };

  // ---- 테스트 알림 (로그인한 본인에게만) ----
  const auth = req.headers.get("authorization") || "";
  if (body.test) {
    const jwt = auth.replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u || !u.user) return J({ ok: false, error: "로그인이 필요해요" }, 401);
    const n = await send(u.user.id, { title: "테스트 알림", body: "알림이 잘 도착했어요 \u{1F44D}", url: "./" }, false);
    return J({ ok: true, sent: n, subs: (await subsOf(u.user.id)).length });
  }

  // ---- 정기 실행 (비밀 값이 맞아야 해요) ----
  if (req.headers.get("x-cron-secret") !== sec.cron_secret) return J({ ok: false, error: "권한이 없어요" }, 401);

  const now = Date.now();
  const kst = new Date(now + 9 * 3600 * 1000);
  const today = kst.toISOString().slice(0, 10);
  const hour = kst.getUTCHours();
  const tomorrow = new Date(now + 33 * 3600 * 1000).toISOString().slice(0, 10);
  const stat: any = { meal: 0, lesson: 0, note: 0, inquiry: 0, error: 0 };

  const { data: subRows } = await sb.from("push_subscriptions").select("user_id");
  const subUsers = [...new Set((subRows || []).map((r: any) => r.user_id))];
  if (!subUsers.length) return J({ ok: true, stat, note: "구독자 없음" });
  const { data: profs } = await sb.from("profiles").select("id,role,is_demo").in("id", subUsers);
  const prof: any = {}; (profs || []).forEach((p: any) => prof[p.id] = p);
  const { data: prefRows } = await sb.from("notif_prefs").select("*").in("user_id", subUsers);
  const pref: any = {}; (prefRows || []).forEach((p: any) => pref[p.user_id] = p);
  const on = (uid: string, k: string) => !(pref[uid] && pref[uid][k] === false);
  const members = subUsers.filter((u) => prof[u] && prof[u].role === "member" && !prof[u].is_demo);
  const staff = subUsers.filter((u) => prof[u] && (prof[u].role === "trainer" || prof[u].role === "admin"));

  // 같은 알림은 한 번만 (push_log에 이미 있으면 건너뛰어요)
  const once = async (uid: string, kind: string, ref: string) => {
    const { error } = await sb.from("push_log").insert({ user_id: uid, kind, ref });
    return !error;
  };

  // 1) 식사 기록 알림: 끼니마다 설정한 시각(기본 아침 9시, 점심 13시, 저녁 20시)이 된 시간대에, 오늘 그 끼니 기록이 없으면
  if (members.length) {
    const { data: ml } = await sb.from("meal_logs").select("user_id,meal_type").eq("log_date", today).in("user_id", members);
    const has = new Set((ml || []).map((r: any) => r.user_id + "|" + r.meal_type));
    for (const m of MEALS) {
      for (const u of members) {
        if (!on(u, m.key) || hour !== ((pref[u] && pref[u][m.hk]) ?? m.def)) continue;
        if (has.has(u + "|" + m.type)) continue;
        if (await once(u, "meal", today + ":" + m.type)) stat.meal += await send(u, { title: m.type + " 식사 기록", body: m.type + " 식사를 아직 기록 안 하셨어요. 간단히 남겨 볼까요?", url: "./#meals" });
      }
    }
  }

  // 2) 수업 하루 전 알림: 18시대에, 내일 PT/OT 수업이 있으면
  if (hour === 18 && members.length) {
    const { data: ls } = await sb.from("lessons").select("id,member_id,start_at,kind,status")
      .gte("start_at", tomorrow + "T00:00:00+09:00").lte("start_at", tomorrow + "T23:59:59+09:00").in("member_id", members);
    for (const l of ls || []) {
      if (l.status === "cancelled" || l.status === "noshow" || !on(l.member_id, "lesson") || (l.kind !== "PT" && l.kind !== "OT")) continue;
      const t = new Date(Date.parse(l.start_at) + 9 * 3600 * 1000).toISOString().slice(11, 16);
      if (await once(l.member_id, "lesson", l.id)) stat.lesson += await send(l.member_id, { title: "수업 안내", body: "내일 " + t + " " + l.kind + " 수업이 있어요", url: "./#schedule" });
    }
  }

  // 3) 트레이너 메모 알림 (최근 3일 안에 등록된 것만)
  if (members.length) {
    const { data: ns } = await sb.from("trainer_notes").select("id,member_id,kind").gte("created_at", new Date(now - 3 * 86400000).toISOString()).in("member_id", members);
    for (const n of ns || []) {
      if (!on(n.member_id, "note")) continue;
      if (await once(n.member_id, "note", n.id)) stat.note += await send(n.member_id, { title: "트레이너 메모", body: n.kind === "oneline" ? "오늘의 한줄평이 도착했어요" : "트레이너가 새 메모를 남겼어요", url: "./#today" });
    }
  }

  // 4) 새 문의 알림 (트레이너/관리자)
  if (staff.length) {
    const { data: qs } = await sb.from("inquiries").select("id,kind").eq("status", "new").gte("created_at", new Date(now - 3 * 86400000).toISOString());
    for (const q of qs || []) for (const u of staff) {
      if (!on(u, "inquiry")) continue;
      if (await once(u, "inquiry", q.id)) stat.inquiry += await send(u, { title: "새 문의", body: "새 " + (q.kind || "문의") + "가 접수됐어요", url: "./" });
    }
  }
  // 5) 오류 알림 (관리자, v1.7.0): 1시간에 5건 넘으면 바로(하루 한 번), 매일 9시대에 전날 오류 요약(오류가 있던 날만)
  const admins = staff.filter((u) => prof[u].role === "admin" && on(u, "error"));
  if (admins.length) {
    const { count: hourN } = await sb.from("app_errors").select("id", { count: "exact", head: true }).gte("created_at", new Date(now - 3600000).toISOString());
    if ((hourN || 0) > 5) {
      for (const u of admins) if (await once(u, "error_burst", today)) stat.error += await send(u, { title: "오류가 몰리고 있어요", body: "최근 1시간 동안 오류가 " + hourN + "건 났어요. 새 버전 확인이 필요해요.", url: "./" });
    }
    if (hour === 9) {
      const start = Date.parse(today + "T00:00:00+09:00") - 86400000, yday = new Date(start + 9 * 3600 * 1000).toISOString().slice(0, 10);
      const { data: ye } = await sb.from("app_errors").select("kind,message").gte("created_at", new Date(start).toISOString()).lt("created_at", new Date(start + 86400000).toISOString()).limit(1000);
      if (ye && ye.length) {
        const { data: old } = await sb.from("app_errors").select("kind,message").gte("created_at", new Date(start - 30 * 86400000).toISOString()).lt("created_at", new Date(start).toISOString()).limit(2000);
        const seen = new Set((old || []).map((e: any) => e.kind + "|" + e.message));
        const fresh = new Set(ye.map((e: any) => e.kind + "|" + e.message).filter((k: string) => !seen.has(k))).size;
        for (const u of admins) if (await once(u, "error_daily", yday)) stat.error += await send(u, { title: "오류 요약", body: "어제 오류 " + ye.length + "건" + (fresh ? "(새 종류 " + fresh + "개)" : "") + "이 있었어요. 눌러서 확인해 주세요.", url: "./" });
      }
    }
  }
  return J({ ok: true, stat, hour });
});

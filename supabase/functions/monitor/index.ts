import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import {
  dailyReport,
  dayOffset,
  evaluate,
  labels,
  viennaDay,
} from "../_shared/metrics.js";
import { measure, MeasurementError, fetchJSON } from "../_shared/providers.js";

const engineNames: Record<string, string> = labels;
const env = (key: string) => Deno.env.get(key);
const db = createClient(
  env("SUPABASE_URL")!,
  env("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
async function value(query: PromiseLike<any>) {
  const result = await query;
  if (result.error) throw new Error("Datenbankoperation fehlgeschlagen");
  return result.data;
}
async function runJob(job: any, request: typeof fetchJSON) {
  let update;
  try {
    const { prompt } = await value(
      db.from("questions").select("prompt").eq("id", job.question_id).single(),
    );
    const reserve = (provider: string, units: number, observedUsage = 0) =>
      value(
        db.rpc("reserve_query", {
          p_id: job.id,
          p_lease: job.lease,
          p_provider: provider,
          p_units: units,
          p_observed_usage: observedUsage,
        }),
      );
    const measured = await measure(job, prompt, env, reserve, request);
    const overview = "overview" in measured ? measured.overview : null;
    const evidence = overview
      ? {
          ...measured,
          overview: { ...overview, scores: evaluate("gemini", overview) },
        }
      : measured;
    update = {
      status: "ok",
      evidence,
      scores: evaluate(job.engine, evidence),
      measured_at: new Date().toISOString(),
      reason: null,
    };
  } catch (error) {
    const retry =
      (!(error instanceof MeasurementError) || error.retry) && job.attempts < 3;
    update = {
      status: retry ? "pending" : "gap",
      reason:
        error instanceof MeasurementError
          ? error.message
          : "Dienst vorübergehend unerreichbar",
      retry_at: new Date(Date.now() + 180000).toISOString(),
    };
  }
  await value(
    db
      .from("observations")
      .update({ ...update, lease: null })
      .eq("id", job.id)
      .eq("lease", job.lease),
  );
}
async function report(day: string) {
  await value(
    db
      .from("observations")
      .update({ status: "gap", lease: null, reason: "Messfenster abgelaufen" })
      .eq("day", day)
      .in("status", ["pending", "working"]),
  );
  const rows = await value(
    db
      .from("observations")
      .select(
        "id,day,slot,question_id,engine,status,scores,model:evidence->>model",
      )
      .gte("day", dayOffset(day, -7))
      .lte("day", day),
  );
  const body = dailyReport(
    rows.map((r: any) => ({ ...r, evidence: { model: r.model } })),
    day,
  );
  await value(
    db
      .from("reports")
      .upsert({ day, body }, { onConflict: "day", ignoreDuplicates: true }),
  );
  const saved = await value(
    db.from("reports").select("body,sent_at").eq("day", day).single(),
  );
  if (saved.sent_at) return;
  const to =
    env("REPORT_RECIPIENTS")
      ?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) || [];
  const from = env("REPORT_FROM"),
    key = env("RESEND_API_KEY");
  if (!to.length || !from || !key) {
    await value(
      db
        .from("reports")
        .update({ mail_status: "unconfigured" })
        .eq("day", day)
        .is("sent_at", null),
    );
    return;
  }
  if (!(await value(db.rpc("claim_mail", { p_day: day })))) return;
  const url = "https://salaongithub.github.io/geo-monitor/";
  const b = saved.body;
  const lines = [
    day + " · " + b.ok + " von 24 Beobachtungen",
    ...Object.entries(b.perEngine).map(
      ([e, num]) => engineNames[e] + ": " + num + "/6",
    ),
    "",
    "Veränderungen zur letzten Messung derselben Frage",
    ...b.changes
      .slice(0, 6)
      .map(
        (c: any) =>
          c.brand +
          " " +
          (c.gain ? "neu sichtbar" : "nicht mehr sichtbar") +
          " bei " +
          engineNames[c.engine] +
          " · Frage " +
          c.slot +
          " · " +
          url +
          "#evidence/" +
          c.id,
      ),
    ...(!b.changes.length
      ? ["Keine belegte Veränderung im vergleichbaren Teil des Panels."]
      : []),
    "",
    "Offene Hinweise",
    ...b.flags
      .filter((f: any) => f.level === "action")
      .slice(0, 5)
      .map(
        (f: any) =>
          engineNames[f.engine] +
          " · Frage " +
          f.slot +
          " · " +
          url +
          "#evidence/" +
          f.id,
      ),
    ...(!b.flags.some((f: any) => f.level === "action")
      ? ["Kein bestätigter wiederholter Ausfall der Markensichtbarkeit."]
      : []),
    "",
    url + "#reports/" + day,
  ];
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      "Idempotency-Key": "geo-monitor-" + day,
    },
    body: JSON.stringify({
      from,
      to,
      subject: "GEO Monitor · Tagesbericht " + day,
      text: lines.join("\n"),
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("Mailversand ausstehend");
  await value(
    db
      .from("reports")
      .update({ mail_status: "sent", sent_at: new Date().toISOString() })
      .eq("day", day),
  );
}
Deno.serve(async (req) => {
  const secret = env("CRON_SECRET");
  if (!secret || req.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 401 });
  if (req.method !== "POST") return new Response(null, { status: 405 });
  try {
    const { action } = await req.json();
    if (!["measure", "report", "retry-gaps"].includes(action))
      return new Response(null, { status: 400 });
    const day = viennaDay();
    await value(db.rpc("prepare_day", { p_day: day }));
    if (action === "report") await report(day);
    else {
      if (action === "retry-gaps")
        await value(db.rpc("retry_gaps", { p_day: day }));
      // Share free account lookups within this batch to stay below the provider's 5 requests/s.
      const checks = new Map<string, Promise<any>>();
      const request: typeof fetchJSON = (url, token, body, timeout) => {
        if (body) return fetchJSON(url, token, body, timeout);
        if (!checks.has(url))
          checks.set(url, fetchJSON(url, token, undefined, timeout));
        return checks.get(url)!;
      };
      const jobs = await value(db.rpc("claim_jobs", { p_day: day }));
      await Promise.all(jobs.map((job: any) => runJob(job, request)));
    }
    return Response.json({ ok: true, day, action });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
});

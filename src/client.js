import { createClient } from "@supabase/supabase-js";
import { panel } from "./catalog.js";
import { dayOffset, viennaDay } from "../supabase/functions/_shared/metrics.js";

const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const db =
  url && key
    ? createClient(url, key, {
        auth: { storageKey: "geo-monitor-auth", persistSession: true },
      })
    : null;
export const blank = () => ({
  role: null,
  questions: panel.map((q) => ({ ...q, id: "plan-" + q.slot })),
  rows: [],
  measures: [],
  reports: [],
  session: null,
});
export async function result(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
async function pages(make) {
  const all = [];
  for (let offset = 0; ; offset += 500) {
    const rows = await result(make().range(offset, offset + 499));
    all.push(...rows);
    if (rows.length < 500) return all;
  }
}
export async function loadTeam(session) {
  if (!db || !session) return blank();
  const role = await result(db.rpc("team_role"));
  if (!role) return { ...blank(), session };
  const [questions, measures, reports] = await Promise.all([
    pages(() => db.from("questions").select("*").order("id")),
    pages(() =>
      db
        .from("measures")
        .select("*")
        .order("published", { ascending: false })
        .order("id"),
    ),
    pages(() =>
      db
        .from("reports")
        .select("day,body,mail_status")
        .order("day", { ascending: false }),
    ),
  ]);
  const today = viennaDay();
  // Fetch only summary flags for the chart. Full answers are available on demand.
  const ranges = [
    [dayOffset(today, -63), today],
    ...measures.map((m) => [
      dayOffset(m.published, -16),
      dayOffset(m.published, 15),
    ]),
  ].sort((a, b) => a[0].localeCompare(b[0]));
  const merged = [];
  for (const [from, to] of ranges) {
    const last = merged.at(-1);
    if (last && from <= last[1]) last[1] = last[1] > to ? last[1] : to;
    else merged.push([from, to]);
  }
  const rows = [];
  for (const [from, to] of merged) {
    rows.push(
      ...(await pages(() =>
        db
          .from("observations")
          .select(
            "id,day,slot,question_id,engine,status,reason,scores,measured_at,model:evidence->>model,overview:evidence->overview->scores",
          )
          .gte("day", from)
          .lte("day", to)
          .order("day")
          .order("id"),
      )),
    );
  }
  for (const row of rows) row.evidence = { model: row.model };
  return { role, questions, measures, reports, rows, session };
}
export function getEvidence(id) {
  return result(
    db
      .from("observations")
      .select("*,questions(prompt,version,topic)")
      .eq("id", id)
      .single(),
  );
}

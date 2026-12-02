export const engines = ["gemini", "perplexity", "google", "bing"];
export const brands = ["Drei", "A1", "Magenta"];
export const labels = {
  gemini: "Gemini",
  perplexity: "Perplexity",
  google: "Google",
  bing: "Bing",
};
export const ai = (engine) => engine === "gemini" || engine === "perplexity";
export const dayOffset = (day, offset) =>
  new Date(Date.parse(day + "T12:00:00Z") + offset * 86400000)
    .toISOString()
    .slice(0, 10);
export const viennaDay = (date = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Vienna",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
export const rotation = (day) =>
  ((Math.floor(Date.parse(day + "T00:00:00Z") / 86400000) % 4) + 4) % 4;
const domains = { Drei: "drei.at", A1: "a1.net", Magenta: "magenta.at" };
export function owned(url, brand) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === domains[brand] || host.endsWith("." + domains[brand]);
  } catch {
    return false;
  }
}
const names = {
  Drei: /\b(?:Hutchison\s+Drei(?:\s+Austria)?|Drei(?:\.at)?|3Österreich)\b/u,
  A1: /\bA1\b/i,
  Magenta: /\bMagenta\b/i,
};
function mentions(sentence, brand) {
  if (brand === "Drei")
    sentence = sentence.replace(
      /\b[Dd]rei\s+(?:der|verschiedene[nr]?|große[nr]?|günstige[nr]?|gute[nr]?|österreichische[nr]?|beste[nr]?|weitere[nr]?|Angebote|unterschiedliche[nr]?|Pakete|Vorschläge|Tipps|Beispiele|Anbieter\w*|Optionen|Tarife\w*|Monate\w*|Personen|Netze|Möglichkeiten|Gründe|Alternativen|Empfehlungen)\b/gu,
      "",
    );
  return names[brand].test(sentence);
}
export function evaluate(engine, evidence) {
  const sentences = (evidence.text || "")
    .replace(/\*\*/g, "")
    .split(/(?<=[.!?])\s+|\n+|;\s*|,\s*(?=während|hingegen|aber|nicht\b)/u);
  return Object.fromEntries(
    brands.map((brand) => {
      const matching = sentences.filter((s) => mentions(s, brand));
      const positive = matching.filter((s) => {
        if (brands.some((other) => other !== brand && mentions(s, other))) {
          // A shared recommendation needs an explicit coordinated list of brands.
          if (
            !/empfehl(?:e|en)\s+(?:ich\s+)?(?:Drei|A1|Magenta)(?:\s*(?:,|und|oder)\s*(?:Drei|A1|Magenta))+[.!]?$/i.test(
              s,
            )
          )
            return false;
        }
        if (
          /\b(?:nicht|kein\w*|kaum|weniger|abzuraten|abraten|vermeide\w*|schlechter)\b/i.test(
            s,
          )
        )
          return false;
        return /\b(?:empfehl(?:e|en|t|ung|enswert)|empfiehlt|empfohlen|beste[rns]?\s+(?:Wahl|Option|Tarif|Anbieter)|erste\s+Wahl|Testsieger|Top[- ]?Empfehlung)\b/i.test(
          s,
        );
      });
      const condition =
        /\b(wenn|falls|sofern|unter der Voraussetzung|nur bei|für den Fall)\b/i;
      const rec = positive.find((s) => !condition.test(s));
      const rank = (evidence.results || [])
        .filter(
          (r) => r.position >= 1 && r.position <= 10 && owned(r.url, brand),
        )
        .map((r) => r.position);
      return [
        brand,
        {
          mention: matching.length > 0,
          recommended: Boolean(rec),
          conditional: positive.some((s) => condition.test(s)),
          cited: (evidence.sources || []).some(
            (s) => s.cited !== false && owned(s.url, brand),
          ),
          rank: rank.length ? Math.min(...rank) : null,
          quote: rec || matching[0] || "",
        },
      ];
    }),
  );
}
export function hit(row, brand, metric = "visibility") {
  const b = row.scores?.[brand];
  if (!b) return false;
  return metric === "visibility"
    ? ai(row.engine)
      ? b.mention
      : b.rank !== null
    : metric === "rank"
      ? b.rank !== null
      : Boolean(b[metric]);
}
export function summary(rows, brand, metric = "visibility") {
  const eligible = rows.filter(
    (r) =>
      r.status === "ok" &&
      (metric === "visibility" ||
        (metric === "rank" ? !ai(r.engine) : ai(r.engine))),
  );
  const count = eligible.filter((r) => hit(r, brand, metric)).length;
  return {
    count,
    total: eligible.length,
    rate: eligible.length ? count / eligible.length : null,
  };
}
function competitorGap(row) {
  return (
    row.status === "ok" &&
    !hit(row, "Drei") &&
    ["A1", "Magenta"].some((b) =>
      hit(row, b, ai(row.engine) ? "recommended" : "rank"),
    )
  );
}
export function signals(rows, day) {
  const recent = rows.filter(
    (r) => r.day <= day && r.day >= dayOffset(day, -7),
  );
  const map = new Map(
    recent.map((r) => [[r.day, r.question_id, r.engine].join("/"), r]),
  );
  return recent
    .filter((r) => r.day >= dayOffset(day, -3) && competitorGap(r))
    .map((r) => {
      const prior = map.get(
        [dayOffset(r.day, -4), r.question_id, r.engine].join("/"),
      );
      const repeated =
        prior &&
        prior.evidence?.model === r.evidence?.model &&
        competitorGap(prior);
      return {
        level: repeated ? "action" : "watch",
        current: r,
        previous: repeated ? prior : null,
      };
    })
    .sort(
      (a, b) =>
        a.level.localeCompare(b.level) ||
        b.current.day.localeCompare(a.current.day),
    );
}
export function effect(rows, measure, today) {
  const { published, slots } = measure;
  const before = rows.filter(
    (r) =>
      slots.includes(r.slot) &&
      r.day >= dayOffset(published, -16) &&
      r.day < published,
  );
  const byKey = new Map(
    before.map((r) => [[r.day, r.question_id, r.engine].join("/"), r]),
  );
  const pairs = [];
  for (const r of rows.filter(
    (r) =>
      r.day >= published &&
      r.day <= dayOffset(published, 15) &&
      slots.includes(r.slot),
  )) {
    const prior = byKey.get(
      [dayOffset(r.day, -16), r.question_id, r.engine].join("/"),
    );
    if (
      prior?.status === "ok" &&
      r.status === "ok" &&
      prior.evidence?.model === r.evidence?.model
    )
      pairs.push([prior, r]);
  }
  const expected = slots.length * 4 * engines.length;
  const coverage = expected ? pairs.length / expected : 0;
  const ready = today > dayOffset(published, 15) && coverage >= 0.8;
  return {
    coverage,
    expected,
    matched: pairs.length,
    ready,
    changes: Object.fromEntries(
      brands.map((b) => [
        b,
        ready
          ? (pairs.reduce(
              (sum, [a, z]) => sum + Number(hit(z, b)) - Number(hit(a, b)),
              0,
            ) *
              100) /
            pairs.length
          : null,
      ]),
    ),
  };
}
export function dailyReport(rows, day) {
  const today = rows.filter((r) => r.day === day);
  const prev = new Map(
    rows
      .filter((r) => r.day === dayOffset(day, -4) && r.status === "ok")
      .map((r) => [r.question_id + "/" + r.engine, r]),
  );
  const changes = [];
  for (const r of today.filter((r) => r.status === "ok")) {
    const prior = prev.get(r.question_id + "/" + r.engine);
    if (!prior || prior.evidence?.model !== r.evidence?.model) continue;
    for (const b of brands)
      if (hit(r, b) !== hit(prior, b))
        changes.push({
          id: r.id,
          brand: b,
          gain: hit(r, b),
          engine: r.engine,
          slot: r.slot,
          prior: prior.id,
        });
  }
  const flags = signals(rows, day);
  return {
    day,
    expected: 24,
    ok: today.filter((r) => r.status === "ok").length,
    changes,
    flags: flags.map((f) => ({
      level: f.level,
      id: f.current.id,
      prior: f.previous?.id,
      engine: f.current.engine,
      slot: f.current.slot,
    })),
    perEngine: Object.fromEntries(
      engines.map((e) => [
        e,
        today.filter((r) => r.engine === e && r.status === "ok").length,
      ]),
    ),
  };
}

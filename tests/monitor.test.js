import test from "node:test";
import assert from "node:assert/strict";
import { panel } from "../src/catalog.js";
import { readFileSync } from "node:fs";
import {
  rotation,
  dayOffset,
  viennaDay,
  engines,
  evaluate,
  summary,
  signals,
  effect,
  dailyReport,
} from "../supabase/functions/_shared/metrics.js";
import { measure, normalize } from "../supabase/functions/_shared/providers.js";

const first = "2026-03-28";
const good = (
  day,
  engine = "gemini",
  text = "Ich empfehle A1.",
  other = {},
) => ({
  id: 1,
  slot: 1,
  question_id: 1,
  day,
  engine,
  status: "ok",
  evidence: { model: "v1" },
  scores: evaluate(engine, { text }),
  ...other,
});
test("four consecutive local dates exhaust the balanced, seeded 24-question panel", () => {
  const seen = new Set(),
    sql = readFileSync(
      new URL(
        "../supabase/migrations/202612030002_questions.sql",
        import.meta.url,
      ),
      "utf8",
    );
  for (let i = 0; i < 4; i++) {
    const group = panel.filter((q) => q.grp === rotation(dayOffset(first, i)));
    assert.equal(group.length, 6);
    assert.equal(group.filter((q) => q.topic === "Mobilfunk").length, 3);
    for (const q of group) {
      assert.ok(sql.includes(q.prompt));
      seen.add(q.slot);
    }
  }
  assert.equal(seen.size, 24);
  assert.equal(viennaDay(new Date("2026-03-29T22:15:00Z")), "2026-03-30");
  assert.equal(viennaDay(new Date("2026-10-25T23:15:00Z")), "2026-10-26");
});
test("brand aliases, negation, conditional recommendations and actual citations", () => {
  const s = evaluate("gemini", {
    text: "Drei Anbieter im Überblick. A1 ist nicht empfehlenswert. Falls 5G verfügbar ist, empfehle ich Magenta.",
    sources: [
      { url: "https://foo.drei.at/a", cited: false },
      { url: "https://a1.net.fake.at", cited: true },
      { url: "https://www.magenta.at/t", cited: true },
    ],
  });
  assert.equal(s.Drei.mention, false);
  assert.equal(s.Drei.cited, false);
  assert.equal(s.A1.mention, true);
  assert.equal(s.A1.recommended, false);
  assert.equal(s.A1.cited, false);
  assert.equal(s.Magenta.recommended, false);
  assert.equal(s.Magenta.conditional, true);
  assert.equal(s.Magenta.cited, true);
  const real = evaluate("gemini", {
    text: "Hutchison Drei Austria bietet 5G. Ich empfehle Drei.",
  });
  assert.equal(real.Drei.recommended, true);
});
test("top ten counts distinct observations and keeps best owned rank", () => {
  const scores = evaluate("google", {
    results: [
      { url: "https://drei.at", position: 12 },
      { url: "https://shop.drei.at", position: 5 },
      { url: "https://drei.at/t", position: 3 },
    ],
  });
  assert.equal(scores.Drei.rank, 3);
  assert.equal(scores.A1.rank, null);
  assert.deepEqual(
    summary(
      [
        { status: "ok", engine: "google", scores },
        { status: "gap", engine: "google" },
      ],
      "Drei",
      "rank",
    ),
    { count: 1, total: 1, rate: 1 },
  );
  assert.equal(summary([], "Drei").rate, null);
});
test("two consecutive rounds require same wording and source with valid evidence", () => {
  const end = dayOffset(first, 4),
    a = good(first),
    b = good(end, "gemini", "Ich empfehle Magenta.", { id: 2 });
  assert.equal(signals([a, b], end)[0].level, "action");
  for (const changed of [
    { question_id: 3 },
    { status: "gap" },
    { engine: "perplexity" },
    { day: dayOffset(first, -4) },
  ]) {
    assert.equal(
      signals([{ ...a, ...changed }, b], end).find((x) => x.current.id === 2)
        .level,
      "watch",
    );
  }
  assert.equal(signals([b], dayOffset(end, 4)).length, 0);
});
test("16-day windows use paired question versions and report coverage with empty days", () => {
  const published = "2026-10-17",
    rows = [];
  for (let i = 0; i < 32; i += 4)
    for (const e of engines) {
      const day = dayOffset(published, i - 16);
      rows.push(
        good(
          day,
          e,
          i >= 16 ? "Drei ist die beste Wahl." : "A1 ist die beste Wahl.",
          {
            scores: evaluate(e, {
              text:
                i >= 16 ? "Drei ist die beste Wahl." : "A1 ist die beste Wahl.",
              results: [
                {
                  position: 1,
                  url: i >= 16 ? "https://drei.at" : "https://a1.net",
                },
              ],
            }),
          },
        ),
      );
    }
  const m = { published, slots: [1] },
    end = dayOffset(published, 16);
  const all = effect(rows, m, end);
  assert.equal(all.ready, true);
  assert.equal(all.changes.Drei, 100);
  assert.equal(all.changes.A1, -100);
  assert.equal(effect(rows, m, published).ready, false);
  assert.equal(effect(rows.slice(4), m, end).ready, false);
  assert.equal(
    effect(
      rows.map((r) => (r.day < published ? r : { ...r, question_id: 9 })),
      m,
      end,
    ).matched,
    0,
  );
});
test("daily report compares only like-for-like observations and preserves evidence ids", () => {
  const day = dayOffset(first, 4),
    prev = good(first),
    latest = good(day, "gemini", "Drei ist die beste Wahl.", { id: 2 });
  const r = dailyReport([prev, latest], day);
  assert.equal(r.expected, 24);
  assert.equal(r.ok, 1);
  assert.equal(r.changes.length, 2);
  assert.equal(r.changes[0].prior, 1);
  assert.equal(
    dailyReport([prev, { ...latest, status: "gap" }], day).changes.length,
    0,
  );
});
test("normalizers reject mismatched market, substituted engine, cached and invalid responses", () => {
  const raw = {
    request: { country: "at", language: "de" },
    meta: { engine: "google" },
    results: [{ position: 1, link: "https://drei.at" }],
    ai_overview: {
      text: "A1 wird empfohlen.",
      sources: [{ link: "https://www.a1.net", cited: true }],
    },
  };
  assert.equal(
    normalize("google", raw).overview.sources[0].url,
    "https://www.a1.net",
  );
  assert.throws(() => normalize("bing", raw));
  assert.throws(() =>
    normalize("google", { ...raw, request: { country: "us" } }),
  );
  assert.throws(() =>
    normalize("google", { ...raw, meta: { engine: "google", cached: true } }),
  );
  assert.throws(() =>
    normalize(
      "perplexity",
      [{ prompt: "other", answer: "yes", model: "perplexity" }],
      "prompt",
    ),
  );
});
test("SerpKite checks the Free account, key ceiling and remaining budget before dispatch", async () => {
  const account = {
    plan: "free", balance: 100, month: { credits: 0 },
    key: { credit_limit: 999, credits_used_month: 0 },
  };
  for (const override of [
    { plan: "paid" }, { balance: 0 }, { month: { credits: 997 } },
    { key: undefined }, { key: { credit_limit: null, credits_used_month: 0 } },
    { key: { credit_limit: 1001, credits_used_month: 997 } },
    { key: { credit_limit: 999, credits_used_month: 997 } },
    { key: { credit_limit: 998, credits_used_month: 996 } },
    { key: { credit_limit: 999 } },
  ]) {
    await assert.rejects(
      measure({ engine: "gemini" }, "Frage", () => "test",
        async () => assert.fail("Invalid account reached reservation"),
        async (url, key, body) => {
          assert.equal(body, undefined);
          return { ...account, ...override };
        },
      ),
      /SerpKite-/,
    );
  }
});
test("SerpKite permits the last credits only when the full request fits and is reserved", async () => {
  for (const [engine, used, cost] of [["google", 998, 1], ["gemini", 996, 3]]) {
    const account = {
      plan: "free", balance: cost, month: { credits: used },
      key: { credit_limit: 1001, credits_used_month: used },
    };
    const result = { request: { country: "at", language: "de" }, meta: { engine },
      results: [{ position: 1, link: "https://drei.at" }], text: "Drei" };
    for (const allow of [false, true]) {
      let dispatched = 0;
      const read = async (url, key, body) => {
        if (!body) return account;
        dispatched++;
        return result;
      };
      const reservation = async (provider, units, observedUsage) => {
        assert.equal(provider, "serpkite");
        assert.equal(units, cost);
        assert.equal(observedUsage, used);
        return allow;
      };
      const job = measure({ engine }, "Test", () => "test", reservation, read);
      if (allow) await job;
      else await assert.rejects(job, /SerpKite-/);
      assert.equal(dispatched, allow ? 1 : 0);
    }
  }
});
test("Perplexity submits only Sonar in AT, within a capped run on a free account", async () => {
  const payloads = [];
  const req = async (url, key, body) => {
    if (url.endsWith("/limits"))
      return {
        data: {
          limits: { maxMonthlyUsageUsd: 5 },
          current: { monthlyUsageUsd: 0.2 },
        },
      };
    if (url.endsWith("/me")) return { data: { plan: { tier: "FREE" } } };
    assert.ok(url.includes("maxTotalChargeUsd=0.02"));
    payloads.push(body);
    return [
      {
        model: "perplexity",
        modelVersion: "sonar",
        prompt: "Test",
        answer: "A1 ist empfehlenswert.",
        citedSources: [{ url: "https://a1.net" }],
      },
    ];
  };
  const r = await measure(
    { engine: "perplexity" },
    "Test",
    () => "test",
    async (provider, units) => provider === "apify" && units === 20,
    req,
  );
  assert.deepEqual(payloads[0].models, ["perplexity"]);
  assert.equal(payloads[0].locationCode, "AT");
  assert.equal(r.sources.length, 1);
});

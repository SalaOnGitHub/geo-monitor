export class MeasurementError extends Error {
  constructor(message, retry = false) {
    super(message);
    this.retry = retry;
  }
}
const sk = "https://api.serpkite.com/v1";
const serpKiteMonthlyLimit = 999;
const ap = "https://api.apify.com/v2";
export async function fetchJSON(url, token, body, timeout = 14000) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeout),
  });
  if (!response.ok)
    throw new MeasurementError(
      "Dienst meldet HTTP " + response.status,
      [408, 429, 500, 502, 503, 504].includes(response.status),
    );
  return response.json();
}
function sources(input) {
  return (Array.isArray(input) ? input : [])
    .map((r) => ({
      url: r.url || r.link,
      title: r.title || "",
      cited: r.cited !== false,
    }))
    .filter((s) => /^https?:\/\//i.test(s.url));
}
export function normalize(engine, data, prompt) {
  const common = {
    country: "AT",
    language: "de",
    results: [],
    sources: [],
    text: "",
    model: null,
  };
  if (engine === "perplexity") {
    const row = Array.isArray(data) ? data[0] : null;
    if (
      !row ||
      row.error ||
      row.model !== "perplexity" ||
      row.prompt !== prompt ||
      !row.answer?.trim()
    )
      throw new MeasurementError("Keine verwertbare Sonar-Antwort");
    return {
      ...common,
      text: row.answer,
      model: row.modelVersion || "sonar",
      sources: sources(row.citedSources),
      surface: "Perplexity Sonar API",
    };
  }
  if (
    data.meta?.engine !== engine ||
    data.meta?.parse_quality === "failed" ||
    data.request?.country?.toLowerCase() !== "at" ||
    data.request?.language?.toLowerCase() !== "de"
  )
    throw new MeasurementError("Dienst oder Markt nicht bestätigt");
  if (data.meta?.cached)
    throw new MeasurementError(
      "Anbieter lieferte eine zwischengespeicherte Messung",
      true,
    );
  if (engine === "gemini") {
    if (!data.text?.trim()) throw new MeasurementError("Leere Gemini-Antwort");
    return {
      ...common,
      text: data.text,
      model: data.model || null,
      sources: sources(data.sources),
      surface: "Gemini · Gastansicht",
    };
  }
  const results = (data.results || [])
    .filter(
      (r) =>
        r.position >= 1 && r.position <= 10 && /^https?:\/\//i.test(r.link),
    )
    .map((r) => ({
      position: r.position,
      url: r.link,
      title: r.title || r.link,
      snippet: r.snippet || "",
    }));
  if (!results.length)
    throw new MeasurementError("Keine auswertbare organische Trefferliste");
  const overview =
    engine === "google" && data.ai_overview?.text?.trim()
      ? {
          text: data.ai_overview.text,
          sources: sources(data.ai_overview.sources),
        }
      : null;
  return { ...common, results, overview, surface: "Organische Suchergebnisse" };
}
export async function measure(job, prompt, env, reserve, request = fetchJSON) {
  if (job.engine === "perplexity") {
    const key = env("APIFY_TOKEN");
    if (!key) throw new MeasurementError("Apify-Zugang fehlt");
    const [user, account] = await Promise.all([
      request(ap + "/users/me", key),
      request(ap + "/users/me/limits", key),
    ]);
    const used = account.data?.current?.monthlyUsageUsd;
    const cap = account.data?.limits?.maxMonthlyUsageUsd;
    if (
      user.data?.plan?.tier !== "FREE" ||
      !Number.isFinite(used) ||
      !Number.isFinite(cap) ||
      used + 0.02 > Math.min(5, cap) ||
      !(await reserve("apify", 20))
    )
      throw new MeasurementError("Apify-Freikontingent nicht verfügbar");
    const data = await request(
      ap +
        "/acts/unseenuser~ai-answer-extractor/run-sync-get-dataset-items?timeout=90&maxItems=1&maxTotalChargeUsd=0.02",
      key,
      {
        prompts: [prompt],
        models: ["perplexity"],
        locationCode: "AT",
        perplexityModel: "sonar",
        internalCostCapUsd: 0.02,
      },
      103000,
    );
    return normalize(job.engine, data, prompt);
  }
  const key = env("SERPKITE_API_KEY");
  if (!key) throw new MeasurementError("SerpKite-Zugang fehlt");
  const cost = job.engine === "gemini" ? 3 : 1;
  const account = await request(sk + "/account", key);
  const keyLimit = account.key?.credit_limit;
  const keyUsage = account.key?.credits_used_month;
  if (!Number.isFinite(keyLimit) || keyLimit <= 0)
    throw new MeasurementError("SerpKite-Schlüssellimit fehlt oder ist ungültig");
  if (
    account.plan !== "free" ||
    !Number.isFinite(account.balance) ||
    account.balance < cost ||
    !Number.isFinite(account.month?.credits) ||
    account.month.credits < 0 ||
    account.month.credits + cost > serpKiteMonthlyLimit ||
    !Number.isFinite(keyUsage) ||
    keyUsage < 0 ||
    keyUsage + cost > Math.min(keyLimit, serpKiteMonthlyLimit) ||
    !(await reserve("serpkite", cost, Math.max(account.month.credits, keyUsage)))
  )
    throw new MeasurementError("SerpKite-Freikontingent nicht verfügbar");
  const options = { country: "at", language: "de" };
  const data =
    job.engine === "gemini"
      ? await request(sk + "/gemini", key, { ...options, prompt }, 105000)
      : await request(
          sk + "/search",
          key,
          { ...options, q: prompt, engine: job.engine, num: 10 },
          35000,
        );
  return normalize(job.engine, data, prompt);
}

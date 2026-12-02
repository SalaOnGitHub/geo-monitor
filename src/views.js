import {
  ai,
  brands,
  labels,
  engines,
  signals,
  summary,
  effect,
  dayOffset,
  rotation,
  viennaDay,
} from "../supabase/functions/_shared/metrics.js";
import { icon } from "./icons.js";
const colors = { Drei: "#637d31", A1: "#4478a2", Magenta: "#ba587d" };
const nav = [
  ["overview", "Überblick", "layout-dashboard"],
  ["questions", "Fragen & Belege", "scan-search"],
  ["measures", "Maßnahmen", "chart-no-axes-combined"],
  ["signals", "Handlungsbedarf", "bell-ring"],
  ["reports", "Tagesberichte", "file-text"],
];
const metricNames = {
  visibility: "Sichtbarkeit",
  mention: "KI-Erwähnung",
  recommended: "KI-Empfehlung",
  cited: "KI-Quellenzitat",
  rank: "Organische Top 10",
};
const date = (d, year = false) =>
  d
    ? new Intl.DateTimeFormat("de-AT", {
        timeZone: "UTC",
        day: "2-digit",
        month: "2-digit",
        ...(year ? { year: "numeric" } : {}),
      }).format(new Date(d.slice(0, 10) + "T12:00Z"))
    : "–";
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const pct = (n) => (n == null ? "–" : Math.round(n * 100) + " %");
const dot = (b) => `<i class="dot" style="--color:${colors[b]}"></i>`;
const empty = (title, text, ico = "layers") =>
  `<div class="empty">${icon(ico)}<strong>${title}</strong><p>${text}</p></div>`;
const chip = (label, kind = "") =>
  `<span class="chip ${kind}">${esc(label)}</span>`;
const safeLink = (href, label) =>
  /^https?:\/\//i.test(href || "")
    ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label || href)} ${icon("external-link")}</a>`
    : esc(label);
const qName = (data, id) =>
  data.questions.find((q) => q.id === id)?.prompt || "Frage aus dem Archiv";
const currentQuestions = (data) =>
  [
    ...new Map(
      [...data.questions]
        .sort((a, b) => a.version - b.version)
        .map((q) => [q.slot, q]),
    ).values(),
  ].sort((a, b) => a.slot - b.slot);
function navLink([key, label, ico], view) {
  return `<a class="nav-link ${key === view ? "active" : ""}" ${key === view ? 'aria-current="page"' : ""} href="#${key}">${icon(ico)}${label}</a>`;
}
function overview(data, state) {
  const today = viennaDay(),
    from = dayOffset(today, 1 - state.period);
  const all = data.rows.filter((r) => r.day >= from && r.day <= today);
  const rows = all.filter(
    (r) =>
      (state.engine === "all" || r.engine === state.engine) &&
      (state.topic === "Alle Themen" ||
        ((r.slot - 1) % 6 < 3 ? "Internet" : "Mobilfunk") === state.topic),
  );
  const todayRows = data.rows.filter((r) => r.day === today),
    count = todayRows.filter((r) => r.status === "ok").length;
  const last = data.rows
    .filter((r) => r.status === "ok" && r.measured_at)
    .map((r) => r.measured_at)
    .sort()
    .at(-1);
  const group = String.fromCharCode(65 + rotation(today));
  const periods = [4, 16, 32];
  return `<section class="atlas"><div class="atlas-copy"><span class="small-caps"><i class="live-dot"></i> MESSGEBIET</span><h2>Österreich</h2><p>24 Kaufentscheidungen rund um Internet und Mobilfunk</p><div class="atlas-facts"><span>${icon("globe")} Deutsch · AT</span><span>${icon("layers")} 4 Dienste</span></div></div><img src="./austria.svg" alt="" class="map"><span class="map-label">47° N &nbsp; / &nbsp; 14° E</span></section>
  <div class="section-title"><h2>Markenvergleich</h2><div class="segments" aria-label="Zeitraum">${periods.map((p) => `<button data-period="${p}" aria-pressed="${p === state.period}">${p} Tage</button>`).join("")}</div></div>
  <div class="toolbar"><label>${icon("sliders-horizontal")}<span class="sr">Kennzahl</span><select data-filter="metric">${Object.entries(
    metricNames,
  )
    .map(
      ([v, n]) =>
        `<option value="${v}" ${state.metric === v ? "selected" : ""}>${n}</option>`,
    )
    .join(
      "",
    )}</select></label><label><span class="sr">Dienst</span><select data-filter="engine"><option value="all">Alle Dienste</option>${engines.map((e) => `<option value="${e}" ${state.engine === e ? "selected" : ""}>${labels[e]}</option>`).join("")}</select></label><label><span class="sr">Thema</span><select data-filter="topic">${["Alle Themen", "Internet", "Mobilfunk"].map((t) => `<option ${state.topic === t ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
  <div class="brand-grid">${brands
    .map((b, i) => {
      const s = summary(rows, b, state.metric);
      const ranks = rows
        .filter((r) => r.status === "ok" && !ai(r.engine))
        .map((r) => r.scores?.[b]?.rank)
        .filter(Number.isInteger);
      return `<article class="brand-card"><div class="brand-label">${dot(b)}<h3>${b}</h3><span>${i === 0 ? "Fokus" : "Vergleich"}</span></div><div class="metric">${pct(s.rate)}</div><p>${metricNames[state.metric]} · ${state.connected && !data.role ? "Teamzugang erforderlich" : s.count + " von " + s.total + " Messungen"}${state.metric === "rank" && ranks.length ? " · Bester Rang " + Math.min(...ranks) : ""}</p></article>`;
    })
    .join("")}</div>
  <div class="analysis-grid"><section class="card chart-card"><div class="card-head"><div class="card-title">${icon("chart-no-axes-combined")}<h2>Sichtbarkeitsverlauf</h2></div><span class="mono">${date(from)} – ${date(today)}</span></div>${trendChart(rows, from, today, state.metric)}<div class="legend">${brands.map((b) => `<span>${dot(b)}${b}</span>`).join("")}</div></section>
  <section class="card daily"><div class="card-head"><div class="card-title">${icon("activity")}<h2>Heutiger Messlauf</h2></div></div><div class="coverage"><b>${state.connected && !data.role ? "–" : count}<small> / 24</small></b><span>Messungen verfügbar</span></div><div class="meter"><i style="width:${(count / 24) * 100}%"></i></div><div class="fact"><span>Fragengruppe</span><strong>${group} · 6 Fragen</strong></div><div class="fact"><span>Geplant</span><strong>06:15 · Wien</strong></div><div class="fact"><span>Letzter Messwert</span><strong>${last ? date(last, true) : "Ausstehend"}</strong></div><a class="text-link" href="#reports">Tagesberichte ansehen ${icon("chevron-right")}</a></section></div>
  ${sourceTable(data, rows, today)}`;
}
function sourceTable(data, rows, today) {
  const over = rows.filter(
    (r) => r.engine === "google" && r.status === "ok" && r.overview,
  );
  return `<section class="card"><div class="card-head"><div class="card-title">${icon("radio-tower")}<h2>Messquellen</h2></div><span class="mono">AT / DE</span></div><div class="table-wrap"><table><thead><tr><th>Dienst</th><th>Messoberfläche</th><th>Gültige Messungen</th><th>Letzte Messung</th></tr></thead><tbody>${engines
    .map((e, i) => {
      const ok = rows.filter((r) => r.engine === e && r.status === "ok");
      return `<tr><td><span class="engine-mark mark-${e}">${["✦", "P", "G", "b"][i]}</span><strong>${labels[e]}</strong></td><td>${["Gemini-Gastansicht", "Sonar API", "Organische Treffer", "Organische Treffer"][i]}</td><td>${ok.length}</td><td>${ok.length ? date(ok.at(-1).day, true) : "Ausstehend"}</td></tr>`;
    })
    .join(
      "",
    )}</tbody></table></div><details class="overview-detail"><summary>Google AI Overviews · ${over.length} beobachtet</summary><p>${over.length ? brands.map((b) => `${b}: ${over.filter((r) => r.overview[b]?.mention).length} Erwähnungen, ${over.filter((r) => r.overview[b]?.cited).length} Quellenzitate`).join(" · ") : "Erscheint eine KI-Übersicht, werden ihre Markenfundstellen und Quellen separat ausgewertet."}</p></details></section>`;
}
function trendChart(rows, from, to, metric) {
  const days = [];
  for (let d = from; d <= to; d = dayOffset(d, 1)) days.push(d);
  const points = brands.map((b) =>
    days.map((d, i) => {
      const s = summary(
        rows.filter((r) => r.day === d),
        b,
        metric,
      );
      return s.rate === null
        ? null
        : [42 + (i / (days.length - 1)) * 496, 113 - s.rate * 96, s];
    }),
  );
  const has = points.some((p) => p.some(Boolean));
  return `<div class="plot"><svg viewBox="0 0 550 135" preserveAspectRatio="none" role="img" aria-label="${has ? "Anteil der sichtbaren Marken pro Messtag" : "Zeitachse ohne auswertbare Beobachtungen"}">${[0, 50, 100].map((v) => `<text x="0" y="${117 - v * 0.96}">${v}%</text><line x1="40" x2="538" y1="${113 - v * 0.96}" y2="${113 - v * 0.96}"/>`).join("")}${points
    .map((pts, i) => {
      let path = "";
      pts.forEach((v, j) => {
        if (v) path += (j && pts[j - 1] ? "L" : "M") + v[0] + " " + v[1] + " ";
      });
      return (
        `<path d="${path}" fill="none" stroke="${colors[brands[i]]}" stroke-width="2"/>` +
        pts
          .map((v, j) =>
            v
              ? `<circle cx="${v[0]}" cy="${v[1]}" r="2.8" fill="${colors[brands[i]]}"><title>${brands[i]} · ${date(days[j])} · ${pct(v[2].rate)} (${v[2].count}/${v[2].total})</title></circle>`
              : "",
          )
          .join("")
      );
    })
    .join(
      "",
    )}<text x="42" y="130">${date(from)}</text><text x="538" y="130" text-anchor="end">${date(to)}</text></svg>${has ? "" : '<span class="plot-empty">Erste Messwerte ausstehend</span>'}</div>`;
}
function questions(data, state) {
  const qs = currentQuestions(data).filter(
    (q) =>
      q.prompt
        .toLocaleLowerCase("de")
        .includes(state.query.toLocaleLowerCase("de")) &&
      (state.qTopic === "Alle Themen" || q.topic === state.qTopic),
  );
  return `<div class="toolbar question-tools"><label>${icon("search")}<input id="q-search" type="search" value="${esc(state.query)}" placeholder="Frage suchen" aria-label="Frage suchen"></label><label><span class="sr">Thema</span><select data-filter="qTopic">${["Alle Themen", "Internet", "Mobilfunk"].map((t) => `<option ${t === state.qTopic ? "selected" : ""}>${t}</option>`).join("")}</select></label><span class="mono">${qs.length} Fragen</span></div><div class="question-list">${qs.map((q) => `<button data-question="${q.slot}" class="question-row"><span class="slot">${String(q.slot).padStart(2, "0")}</span><span><small>${q.topic} · Gruppe ${"ABCD"[q.grp]}</small><b>${esc(q.prompt)}</b></span>${icon("chevron-right")}</button>`).join("") || empty("Keine passende Frage", "Ändere den Suchbegriff oder den Themenfilter.", "search")}</div>`;
}
function measures(data) {
  return `<div class="section-title"><h2>Maßnahmenprotokoll</h2>${data.role === "editor" ? `<button class="primary" data-add>${icon("plus")} Maßnahme erfassen</button>` : ""}</div>${
    data.measures
      .map((m) => {
        const e = effect(data.rows, m, viennaDay());
        return `<article class="card detail"><div class="eyeline">${date(m.published, true)} · ${m.slots.length} Fragen</div><h2>${esc(m.title)}</h2>${safeLink(m.url, "Zielseite öffnen")}<p>16 Tage davor und danach · ${e.matched}/${e.expected} vergleichbare Messpaare (${pct(e.coverage)})</p>${e.ready ? brands.map((b) => `<b>${b} ${e.changes[b].toFixed(1)} pp</b>`).join(" · ") : chip("Datenaufbau")}<p>Verglichen werden identische Frageversionen und Dienste. Änderungen zeigen einen zeitlichen Zusammenhang.</p></article>`;
      })
      .join("") ||
    empty(
      "Noch keine Maßnahmen erfasst",
      "Hier lassen sich Änderungen an einer Zielseite mit der Sichtbarkeit der betroffenen Fragen vergleichen.",
      "chart-no-axes-combined",
    )
  }`;
}
function issues(data) {
  const rows = signals(data.rows, viennaDay());
  const enough =
    data.rows.filter(
      (r) => r.status === "ok" && r.day >= dayOffset(viennaDay(), -7),
    ).length >=
    0.8 * 192;
  return rows.length
    ? rows
        .map(
          (f) =>
            `<article class="card detail">${chip(f.level === "action" ? "Handlungsbedarf" : "Beobachten", f.level)}<h2>${esc(qName(data, f.current.question_id))}</h2><p>${labels[f.current.engine]} · Drei fehlt, ein Wettbewerber ist ${ai(f.current.engine) ? "empfohlen" : "in den Top 10"}.</p>${evidenceLink(f.current.id, date(f.current.day, true))} ${f.previous ? evidenceLink(f.previous.id, "Vorheriger Beleg") : ""}</article>`,
        )
        .join("")
    : empty(
        enough ? "Kein akuter Handlungsbedarf" : "Datenaufbau",
        enough
          ? "Die abgeschlossenen Messungen enthalten keinen wiederholten Sichtbarkeitsverlust."
          : "Für die Beurteilung braucht es wiederholte Messungen derselben Frage auf demselben Dienst.",
        "bell-ring",
      );
}
const evidenceLink = (id, label) =>
  `<a class="text-link" href="#evidence/${Number(id)}">${esc(label)} ${icon("chevron-right")}</a>`;
function reports(data) {
  return data.reports.length
    ? data.reports
        .map(
          (r) =>
            `<a class="question-row" href="#reports/${esc(r.day)}">${icon("file-text")}<span><small>${r.body.ok} von 24 Beobachtungen</small><b>Tagesbericht · ${date(r.day, true)}</b></span>${icon("chevron-right")}</a>`,
        )
        .join("")
    : empty(
        "Der erste Tagesbericht steht noch aus",
        "Jeden Morgen um 07:30 Uhr wird der Messlauf mit Veränderungen, Datenlücken und Belegen archiviert.",
        "file-text",
      );
}
function reportDetail(data, day) {
  const r = data.reports.find((x) => x.day === day);
  if (!r)
    return empty(
      "Bericht nicht verfügbar",
      "Der Bericht ist nach Freigabe und Erstellung im Archiv sichtbar.",
    );
  const b = r.body;
  return `<a class="text-link" href="#reports">Alle Tagesberichte</a><section class="card detail"><div class="eyeline">${date(r.day, true)}</div><h2>${b.ok} von ${b.expected} Messungen verfügbar</h2><p>${engines.map((e) => `${labels[e]} ${b.perEngine[e]}/6`).join(" · ")}</p><p>E-Mail · ${{ sent: "an Versanddienst übergeben", unconfigured: "Zugang oder Verteiler fehlt", sending: "wird versendet", pending: "ausstehend" }[r.mail_status] || "ausstehend"}</p><h3>Veränderungen zur Vergleichsgruppe</h3>${b.changes.map((c) => `<p>${esc(c.brand)} bei ${labels[c.engine]} ${c.gain ? "neu sichtbar" : "nicht mehr sichtbar"} · ${evidenceLink(c.id, "Aktueller Beleg")} ${evidenceLink(c.prior, "Vorheriger Beleg")}</p>`).join("") || "<p>Keine belegte Veränderung im vergleichbaren Teil des Panels.</p>"}<h3>Hinweise</h3>${b.flags.map((f) => `<p>${f.level === "action" ? "Handlungsbedarf" : "Beobachten"} · ${labels[f.engine]} · ${evidenceLink(f.id, "Frage " + f.slot)} ${f.prior ? evidenceLink(f.prior, "Vorheriger Beleg") : ""}</p>`).join("") || "<p>Keine belegten Hinweise im erfassten Zeitraum.</p>"}</section>`;
}
function questionDetail(data, slot) {
  const q = currentQuestions(data).find((x) => x.slot === slot);
  if (!q)
    return empty(
      "Frage nicht gefunden",
      "Öffne eine Frage aus dem Fragenpanel.",
    );
  const rows = data.rows
    .filter((r) => r.slot === slot)
    .sort((a, b) => b.day.localeCompare(a.day));
  return `<a class="text-link" href="#questions">Alle Fragen</a><section class="card detail"><div class="eyeline">${q.topic} · Gruppe ${"ABCD"[q.grp]} · Version ${q.version}</div><h2>${esc(q.prompt)}</h2>${q.starts > viennaDay() ? `<p>Neue Version gültig ab ${date(q.starts, true)}</p>` : ""}${data.role === "editor" ? `<button class="secondary" data-edit="${q.slot}">Neue Frageversion anlegen</button>` : ""}</section><div class="evidence-grid">${engines
    .map((e) => {
      const r = rows.find((x) => x.engine === e);
      return `<article class="card detail"><h3>${labels[e]}</h3><p>${r ? date(r.day, true) + " · " + (r.status === "ok" ? "Gemessen" : esc(r.reason || "Ausstehend")) : "Messung ausstehend"}</p>${r ? evidenceLink(r.id, "Messdetails") : ""}</article>`;
    })
    .join(
      "",
    )}</div>${rows.length ? `<section class="card detail"><h2>Messhistorie</h2>${rows.map((r) => `<p>${evidenceLink(r.id, date(r.day, true) + " · " + labels[r.engine] + " · " + (r.status === "ok" ? "Gemessen" : "Datenlücke"))}</p>`).join("")}</section>` : ""}`;
}
function evidence(row) {
  const e = row.evidence || {},
    q = row.questions;
  const scores = (stats) =>
    `<div class="table-wrap"><table><thead><tr><th>Marke</th><th>Erwähnt</th><th>Empfehlung</th><th>Zitiert</th><th>Bester Rang</th></tr></thead><tbody>${brands.map((b) => `<tr><th>${dot(b)} ${b}</th><td>${stats[b].mention ? "Ja" : "–"}</td><td>${stats[b].recommended ? "Ja" : stats[b].conditional ? "Bedingt" : "–"}</td><td>${stats[b].cited ? "Ja" : "–"}</td><td>${stats[b].rank ?? "–"}</td></tr>`).join("")}</tbody></table></div>`;
  const links = (s) =>
    (s || [])
      .map(
        (x) =>
          `<li>${safeLink(x.url, x.title || x.url)}${x.cited === false ? " · gelistet" : ""}</li>`,
      )
      .join("");
  return `<a class="text-link" href="#questions/${row.slot}">Zur Frage</a><section class="card detail"><div class="eyeline">${labels[row.engine]} · ${date(row.day, true)} · Version ${q.version}</div><h2>${esc(q.prompt)}</h2><p>${esc(e.surface || "Messstatus")} ${e.model ? "· " + esc(e.model) : ""} ${e.country ? "· " + esc(e.country) + " / " + esc(e.language) : ""} ${row.measured_at ? "· " + new Date(row.measured_at).toLocaleTimeString("de-AT", { timeZone: "Europe/Vienna", hour: "2-digit", minute: "2-digit" }) + " Wien" : ""}</p>${
    row.status === "ok"
      ? scores(row.scores) +
        (ai(row.engine)
          ? brands
              .filter((b) => row.scores[b].quote)
              .map((b) => `<p><b>${b}</b> · „${esc(row.scores[b].quote)}“</p>`)
              .join("")
          : "")
      : chip(row.reason || "Messung ausstehend")
  }</section>${row.status === "ok" ? `<section class="card detail"><h2>${ai(row.engine) ? "Originalantwort" : "Organische Treffer"}</h2>${e.text ? `<div class="answer">${esc(e.text)}</div>` : ""}${(e.results || []).map((r) => `<p><b>${r.position}.</b> ${safeLink(r.url, r.title)}<br>${esc(r.snippet)}</p>`).join("")}${e.sources?.length ? `<h3>Quellen</h3><ol>${links(e.sources)}</ol>` : ""}${e.overview ? `<h3>Google AI Overview</h3>${scores(e.overview.scores)}<div class="answer">${esc(e.overview.text)}</div><ol>${links(e.overview.sources)}</ol>` : ""}</section>` : ""}`;
}
function layout(data, state, view, id, detail) {
  const active = view === "evidence" ? "questions" : view;
  const title = nav.find((x) => x[0] === active)?.[1] || "Überblick";
  const descriptions = {
    overview:
      "Die Sichtbarkeit von Drei, A1 und Magenta in KI-Antworten und Suchergebnissen.",
    questions: "Die Kaufentscheidungen im Messpanel und ihre Quellen.",
    measures: "SEO- und GEO-Änderungen und ihre beobachtete Wirkung.",
    signals: "Wiederkehrende Lücken im Vergleich zu A1 und Magenta.",
    reports: "Messabdeckung, Veränderungen und Belege nach Messtag.",
  };
  let content =
    view === "evidence"
      ? detail
      : view === "questions" && id
        ? questionDetail(data, Number(id))
        : view === "reports" && id
          ? reportDetail(data, id)
          : (
              { overview, questions, measures, signals: issues, reports }[
                active
              ] || overview
            )(data, state);
  if (state.connected && !data.role && active === "overview")
    content =
      '<div class="access-note">' +
      icon("lock-keyhole") +
      "<span><b>Teamansicht gesperrt</b> · " +
      (data.session
        ? "Die Mitgliedschaft muss freigeschaltet werden."
        : "Melde dich an, um interne Messwerte und Berichte zu sehen.") +
      "</span></div>" +
      content;
  const status = data.role
    ? "Teamzugang"
    : data.session
      ? "Freigabe ausstehend"
      : "Öffentliche Vorschau";
  return `<div class="shell"><aside class="${state.menu ? "open" : ""}"><a href="#overview" class="brand"><img src="./mark.svg" alt=""><b>GEO <span>Monitor</span></b></a><div class="side-label">ARBEITSBEREICH</div><nav>${nav.map((n) => navLink(n, active)).join("")}</nav><div class="side-foot">${icon("fingerprint")}<div><b>${status}</b><small>${data.role === "editor" ? "Bearbeiten" : data.role ? "Lesen" : "Interne Daten geschützt"}</small></div></div></aside><div class="workspace"><header class="topbar"><button class="hamb" aria-label="Navigation öffnen" data-menu>${icon("menu")}</button><span class="crumb">Workspace <i>/</i> <b>${title}</b></span><div class="head-actions"><span class="market"><i></i> Österreich</span><button class="auth" data-auth>${icon(data.session ? "log-out" : "log-in")} ${data.session ? "Abmelden" : "Team-Login"}</button></div></header><main id="content"><div class="pagehead"><div><h1>${view === "evidence" ? "Messbeleg" : title}</h1><p>${descriptions[active] || ""}</p></div><span class="date">${icon("calendar-days")}${new Intl.DateTimeFormat("de-AT", { timeZone: "Europe/Vienna", day: "numeric", month: "short", year: "numeric" }).format(new Date())}</span></div>${state.loadError ? '<p role="alert" class="alert">Daten konnten nicht geladen werden. <button data-refresh>Erneut versuchen</button></p>' : ""}${content}</main><footer>GEO Monitor <span>Österreich · Europe/Vienna</span></footer></div></div>`;
}
export { layout, esc, empty, evidence, currentQuestions };

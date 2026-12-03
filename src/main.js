import "@fontsource-variable/dm-sans";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import { db, blank, loadTeam, getEvidence, result } from "./client.js";
import { layout, esc, empty, evidence, currentQuestions } from "./views.js";
import { icon } from "./icons.js";
import { viennaDay } from "../supabase/functions/_shared/metrics.js";
let data = blank(),
  generation = 0,
  renderId = 0;
const state = {
  connected: Boolean(db),
  period: 16,
  metric: "visibility",
  engine: "all",
  topic: "Alle Themen",
  qTopic: "Alle Themen",
  query: "",
  menu: false,
  loadError: false,
};
const app = document.querySelector("#app"),
  dialog = document.querySelector("#dialog"),
  notice = document.querySelector("#notice");
const routes = new Set([
  "overview",
  "questions",
  "measures",
  "signals",
  "reports",
  "evidence",
]);
function route() {
  const [view, id] = location.hash.slice(1).split("/");
  return [routes.has(view) ? view : "overview", id];
}
function show(message) {
  notice.textContent = message;
  notice.classList.add("visible");
  setTimeout(() => notice.classList.remove("visible"), 4500);
}
async function render() {
  const seq = ++renderId;
  const [view, id] = route();
  let detail = empty(
    data.role ? "Messbeleg wird geladen" : "Team-Login erforderlich",
    data.role
      ? "Die Originalmessung wird abgerufen."
      : "Melde dich für den Zugriff auf diesen Beleg an.",
  );
  app.innerHTML = layout(data, state, view, id, detail);
  if (view === "evidence" && data.role && /^\d+$/.test(id)) {
    try {
      detail = evidence(await getEvidence(id));
    } catch {
      detail = empty(
        "Beleg nicht verfügbar",
        "Der Datensatz konnte nicht geladen werden.",
      );
    }
    if (seq === renderId) app.innerHTML = layout(data, state, view, id, detail);
  }
}
async function refresh(session) {
  const seq = ++generation;
  if (data.session?.user.id !== session?.user.id) {
    data = blank();
    render();
  }
  try {
    const next = await loadTeam(session);
    if (seq !== generation) return;
    data = next;
    state.loadError = false;
  } catch {
    if (seq !== generation) return;
    data = { ...blank(), session };
    state.loadError = true;
  }
  await render();
}
function modal(title, html, form = "") {
  dialog.innerHTML = `<div class="modal-head"><h2>${title}</h2><button class="icon-btn" data-close aria-label="Schließen">${icon("x")}</button></div><form data-form="${form}">${html}<div role="status" class="form-status"></div></form>`;
  if (!dialog.open) dialog.showModal();
}
function auth() {
  if (data.session) {
    db.auth.signOut().then(({ error }) => {
      if (error) show("Abmeldung fehlgeschlagen.");
      else refresh(null);
    });
    return;
  }
  if (!db) {
    modal(
      "Team-Login",
      `<p>Diese Vorschau zeigt den Messplan. Der Team-Login wird mit der Verbindung zum Supabase-Projekt aktiviert.</p><button class="primary" type="button" data-close>Zur Übersicht</button>`,
    );
    return;
  }
  modal(
    "Team-Login",
    `<p>Du erhältst eine Anmelde-E-Mail an deine freigeschaltete Team-Adresse.</p><label>E-Mail-Adresse<input name="email" type="email" autocomplete="email" required></label><button class="primary">Anmelde-E-Mail anfordern</button>`,
    "login",
  );
}
function newMeasure() {
  modal(
    "Maßnahme erfassen",
    `<label>Maßnahme<input name="title" minlength="3" maxlength="160" required></label><label>Zielseite<input name="url" type="url" placeholder="https://" required></label><label>Veröffentlicht am<input type="date" name="published" value="${viennaDay()}" required></label><fieldset><legend>Betroffene Fragen</legend>${currentQuestions(
      data,
    )
      .map(
        (q) =>
          `<label class="choice"><input type="checkbox" name="slots" value="${q.slot}"><span>${esc(q.prompt)}</span></label>`,
      )
      .join("")}</fieldset><button class="primary">Speichern</button>`,
    "measure",
  );
}
app.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-menu")) {
    state.menu = !state.menu;
    render();
    return;
  }
  if (button.hasAttribute("data-auth")) {
    auth();
    return;
  }
  if (button.hasAttribute("data-refresh")) {
    await refresh((await db?.auth.getSession())?.data.session);
    return;
  }
  if (button.dataset.period) {
    state.period = Number(button.dataset.period);
    render();
    return;
  }
  if (button.dataset.question) {
    location.hash = "questions/" + button.dataset.question;
    return;
  }
  if (data.role !== "editor") return;
  if (button.hasAttribute("data-add")) newMeasure();
  if (button.dataset.edit) {
    const q = currentQuestions(data).find(
      (x) => x.slot === Number(button.dataset.edit),
    );
    modal(
      "Frage bearbeiten",
      `<p>Der neue Wortlaut startet ab morgen eine eigene Messreihe.</p><input type="hidden" name="slot" value="${q.slot}"><input type="hidden" name="version" value="${q.version}"><label>Wortlaut<textarea name="prompt" minlength="12" maxlength="500" required>${esc(q.prompt)}</textarea></label><button class="primary">Version speichern</button>`,
      "question",
    );
  }
});
app.addEventListener("change", (e) => {
  if (e.target.dataset.filter) {
    state[e.target.dataset.filter] = e.target.value;
    render();
  }
});
app.addEventListener("input", (e) => {
  if (e.target.id === "q-search") {
    state.query = e.target.value;
    const cursor = e.target.selectionStart;
    render();
    const field = document.querySelector("#q-search");
    field.focus();
    field.setSelectionRange(cursor, cursor);
  }
});
dialog.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]") || e.target === dialog) dialog.close();
});
dialog.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target,
    f = new FormData(form),
    status = form.querySelector(".form-status"),
    submit = form.querySelector('button:not([type="button"])');
  if (!submit || submit.disabled) return;
  submit.disabled = true;
  try {
    switch (form.dataset.form) {
      case "login": {
        const email = f.get("email").trim();
        const { error } = await db.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: false,
            emailRedirectTo: location.origin + location.pathname,
          },
        });
        if (error) throw error;
        modal(
          "Anmelde-E-Mail versendet",
          `<p>Öffne den Anmeldelink in deiner E-Mail. Falls die E-Mail einen Einmalcode enthält, kannst du ihn hier eingeben.</p><input type="hidden" name="email" value="${esc(email)}"><label>Anmeldecode<input inputmode="numeric" name="code" autocomplete="one-time-code" pattern="[0-9]{6,10}" required></label><button class="primary">Anmelden</button>`,
          "otp",
        );
        return;
      }
      case "otp": {
        const { error, data: login } = await db.auth.verifyOtp({
          email: f.get("email"),
          token: f.get("code").trim(),
          type: "email",
        });
        if (error) throw error;
        dialog.close();
        await refresh(login.session);
        if (!data.role) show("Die Teamfreigabe steht aus.");
        return;
      }
      case "question":
        await result(
          db.rpc("edit_prompt", {
            p_slot: Number(f.get("slot")),
            p_version: Number(f.get("version")),
            p_prompt: f.get("prompt").trim(),
          }),
        );
        break;
      case "measure": {
        const slots = f.getAll("slots").map(Number);
        if (!slots.length)
          throw Error("Bitte mindestens eine Frage auswählen.");
        await result(
          db.rpc("save_measure", {
            p_title: f.get("title"),
            p_url: f.get("url"),
            p_day: f.get("published"),
            p_slots: slots,
          }),
        );
        break;
      }
      default:
        return;
    }
    dialog.close();
    await refresh(data.session);
    show("Änderung gespeichert.");
  } catch (err) {
    status.textContent =
      err.message || "Aktion fehlgeschlagen. Bitte erneut versuchen.";
  } finally {
    submit.disabled = false;
  }
});
window.addEventListener("hashchange", () => {
  state.menu = false;
  render();
  window.scrollTo(0, 0);
});
render();
if (db)
  db.auth.onAuthStateChange((_event, session) => {
    setTimeout(() => refresh(session), 0);
  });

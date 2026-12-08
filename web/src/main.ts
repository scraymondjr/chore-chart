// Screen: household-setup (product/technical/interface.md). Wizard to create a household, or join from an invite link.
import type { SupabaseClient } from "@supabase/supabase-js";
import { makeClient, createHousehold, createInvite, joinHousehold } from "./api";
import { STARTER_CHORES, inviteUrl, messageForError, tokenFromHash, validateSetup } from "./household";

const app = document.getElementById("app")!;
const PENDING_KEY = "chore-chart.pendingInvite"; // survives the sign-in redirect

function html(strings: TemplateStringsArray, ...v: string[]) {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
  app.innerHTML = strings.reduce((a, s, i) => a + s + (i < v.length ? esc(v[i]) : ""), "");
}
const val = (id: string) => (document.getElementById(id) as HTMLInputElement).value;
const showError = (m: string) => { document.getElementById("err")!.textContent = m; };

async function main() {
  let db: SupabaseClient;
  try { db = makeClient(); } catch (e) { html`<p class="error">${(e as Error).message}</p>`; return; }

  const hashToken = tokenFromHash(location.hash);
  if (hashToken) localStorage.setItem(PENDING_KEY, hashToken);

  const { data } = await db.auth.getSession();
  if (!data.session) return signInScreen(db);

  const pending = localStorage.getItem(PENDING_KEY);
  return pending ? joinScreen(db, pending) : createScreen(db);
}

function signInScreen(db: SupabaseClient) {
  html`<h2>Sign in</h2><p class="muted">We email you a sign-in link. No password.</p>
    <label for="email">Email</label><input id="email" type="email" autocomplete="email" />
    <button id="go">Email me a link</button><p id="err" class="error"></p>`;
  document.getElementById("go")!.onclick = async () => {
    const { error } = await db.auth.signInWithOtp({ email: val("email"), options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) showError("Could not send the link. Check the address and try again.");
    else html`<p>Check your email for the sign-in link, then come back here.</p>`;
  };
}

function createScreen(db: SupabaseClient) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  html`<h2>Set up your household</h2>
    <label for="first">Your first name</label><input id="first" type="text" autocomplete="given-name" />
    <label for="name">Household name</label><input id="name" type="text" placeholder="Home" />
    <label for="tz">Time zone</label><input id="tz" type="text" value="${tz}" />
    <fieldset class="chores"><legend>Starter chores (optional)</legend>
    </fieldset><p id="err" class="error"></p><button id="go">Create household</button>`;
  const box = app.querySelector(".chores")!;
  for (const c of STARTER_CHORES) {
    const l = document.createElement("label"); const i = document.createElement("input");
    i.type = "checkbox"; i.value = c; l.append(i, document.createTextNode(c)); box.append(l);
  }
  document.getElementById("go")!.onclick = async () => {
    const starters = [...box.querySelectorAll<HTMLInputElement>("input:checked")].map((i) => i.value);
    const input = { name: val("name"), timeZone: val("tz"), firstName: val("first"), starters };
    const bad = validateSetup(input); if (bad) return showError(bad);
    try {
      const id = await createHousehold(db, input);
      const token = await createInvite(db, id);
      const link = inviteUrl(location.origin + location.pathname, token);
      html`<h2>${input.name} is ready</h2><p>Your chart is empty. Send this link to your partner. It works once and expires in 7 days.</p>
        <p><code id="link">${link}</code></p><button id="copy">Copy link</button>`;
      document.getElementById("copy")!.onclick = () => navigator.clipboard.writeText(link);
    } catch (e) { showError(messageForError((e as Error).message)); }
  };
}

function joinScreen(db: SupabaseClient, token: string) {
  html`<h2>Join your household</h2><label for="first">Your first name</label>
    <input id="first" type="text" autocomplete="given-name" /><p id="err" class="error"></p><button id="go">Join</button>`;
  document.getElementById("go")!.onclick = async () => {
    if (!val("first").trim()) return showError("Enter your first name.");
    try {
      await joinHousehold(db, token, val("first"));
      localStorage.removeItem(PENDING_KEY); history.replaceState(null, "", location.pathname);
      html`<h2>You're in</h2><p>You share the same empty chart now.</p>`;
    } catch (e) { showError(messageForError((e as Error).message)); }
  };
}

void main();

// Pure helpers for the household-setup screen (UC-01). No network, easy to test.

export const STARTER_CHORES = ["Dishes", "Trash", "Laundry", "Vacuum", "Clean bathroom"] as const;

/** Invites live in the URL fragment so the token is never sent to a server in a request line or log. */
export function inviteUrl(origin: string, token: string): string {
  return `${origin.replace(/\/$/, "")}/#/join/${encodeURIComponent(token)}`;
}

export function tokenFromHash(hash: string): string | null {
  const m = /^#\/join\/([^/?#]+)$/.exec(hash);
  return m ? decodeURIComponent(m[1]) : null;
}

export type SetupInput = { name: string; timeZone: string; firstName: string; starters: string[] };

/** Returns an error message, or null when the input is fine. Mirrors the checks the database makes. */
export function validateSetup(i: SetupInput): string | null {
  if (!i.name.trim()) return "Give your household a name.";
  if (!i.firstName.trim()) return "Enter your first name.";
  try { new Intl.DateTimeFormat("en-US", { timeZone: i.timeZone }); } catch { return "That time zone is not valid."; }
  return null;
}

/** Friendly text for the error codes the database functions raise. */
export function messageForError(raw: string): string {
  if (raw.includes("household_name_required")) return "Give your household a name.";
  if (raw.includes("first_name_required")) return "Enter your first name.";
  if (raw.includes("time_zone_invalid")) return "That time zone is not valid.";
  if (raw.includes("invite_already_used")) return "This invite was already used.";
  if (raw.includes("invite_expired")) return "This invite has expired. Ask for a new one.";
  if (raw.includes("invite_not_found")) return "This invite link is not valid.";
  if (raw.includes("already_member")) return "You are already in this household.";
  if (raw.includes("not_signed_in")) return "Please sign in first.";
  return "Something went wrong. Try again.";
}

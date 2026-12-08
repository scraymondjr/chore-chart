import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Minimal stand-in for the parts of Supabase the migrations rely on. */
const SUPABASE_STUB = `
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid());
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated;
-- Supabase grants new tables and functions in public to these roles by default; mimic it so the migration must revoke.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
`;

export async function newDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  const dir = join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(join(dir, f), "utf8"));
  }
  return db;
}

export async function newUser(db: PGlite): Promise<string> {
  const r = await db.query<{ id: string }>("insert into auth.users default values returning id");
  return r.rows[0].id;
}

/** Run `fn` as a signed-in user (role `authenticated`, so row-level security applies). */
export async function asUser<T>(db: PGlite, userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${userId ? "authenticated" : "anon"}`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}

export async function createHousehold(
  db: PGlite, user: string, name = "Home", tz = "America/Los_Angeles", first = "Stephen", starters: string[] = [],
): Promise<string> {
  return asUser(db, user, async () => {
    const r = await db.query<{ create_household: string }>(
      "select create_household($1,$2,$3,$4) as create_household", [name, tz, first, starters]);
    return r.rows[0].create_household;
  });
}

export async function createInvite(db: PGlite, user: string, household: string): Promise<string> {
  return asUser(db, user, async () => {
    const r = await db.query<{ t: string }>("select create_invite($1) as t", [household]);
    return r.rows[0].t;
  });
}

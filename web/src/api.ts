import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SetupInput } from "./household";

export function makeClient(): SupabaseClient {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !key) throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY (see docs/SETUP-NEEDED.md).");
  return createClient(url, key);
}

async function rpc<T>(db: SupabaseClient, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await db.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export const createHousehold = (db: SupabaseClient, i: SetupInput) =>
  rpc<string>(db, "create_household", { p_name: i.name, p_time_zone: i.timeZone, p_first_name: i.firstName, p_starter_chores: i.starters });
export const createInvite = (db: SupabaseClient, householdId: string) =>
  rpc<string>(db, "create_invite", { p_household_id: householdId });
export const joinHousehold = (db: SupabaseClient, token: string, firstName: string) =>
  rpc<string>(db, "join_household", { p_token: token, p_first_name: firstName });

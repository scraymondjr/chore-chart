// Tests for product/functional/specs/UC-01.md. One describe per AC / EV.
import { describe, it, expect, beforeEach } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { newDb, newUser, asUser, createHousehold, createInvite } from "../helpers/db";

let db: PGlite;
beforeEach(async () => { db = await newDb(); });

const rows = async (sql: string, params: unknown[] = []) => (await db.query(sql, params)).rows as any[];

describe("UC-01 AC-01: one person creates a household", () => {
  it("creates a household, makes the creator its admin, and gives a single-use invite link", async () => {
    const stephen = await newUser(db);
    const hid = await createHousehold(db, stephen, "Home", "America/Los_Angeles", "Stephen");
    const token = await createInvite(db, stephen, hid);
    expect(token.length).toBeGreaterThanOrEqual(32);
    await asUser(db, stephen, async () => {
      expect(await rows("select name, time_zone from households")).toEqual([{ name: "Home", time_zone: "America/Los_Angeles" }]);
      expect(await rows("select first_name, role from members")).toEqual([{ first_name: "Stephen", role: "admin" }]);
      expect(await rows("select * from chores")).toEqual([]); // an empty chart
    });
    // the invite is stored only as a hash, never as the raw token
    const stored = await rows("select token_hash from invites");
    expect(stored).toHaveLength(1);
    expect(stored[0].token_hash).not.toContain(token);
  });

  it("rejects an empty name and creates nothing", async () => {
    const stephen = await newUser(db);
    for (const bad of ["", "   "]) {
      await expect(createHousehold(db, stephen, bad)).rejects.toThrow(/household_name_required/);
    }
    expect(await rows("select count(*)::int as n from households")).toEqual([{ n: 0 }]);
    expect(await rows("select count(*)::int as n from members")).toEqual([{ n: 0 }]);
  });

  it("rejects an unknown time zone and a signed-out caller", async () => {
    const stephen = await newUser(db);
    await expect(createHousehold(db, stephen, "Home", "Mars/Olympus")).rejects.toThrow(/time_zone_invalid/);
    await expect(asUser(db, null, () => db.query("select create_household('Home','UTC','X','{}')"))).rejects.toThrow();
  });

  it("only an admin can create an invite", async () => {
    const stephen = await newUser(db);
    const partner = await newUser(db);
    const hid = await createHousehold(db, stephen);
    const token = await createInvite(db, stephen, hid);
    await asUser(db, partner, () => db.query("select join_household($1,$2)", [token, "Partner"]));
    await expect(createInvite(db, partner, hid)).rejects.toThrow(/not_found/);
  });
});

describe("UC-01 AC-02: the partner joins from the link", () => {
  it("adds the partner as a member and shows the same empty chart", async () => {
    const stephen = await newUser(db);
    const partner = await newUser(db);
    const hid = await createHousehold(db, stephen);
    const token = await createInvite(db, stephen, hid);
    const joined = await asUser(db, partner, async () =>
      (await db.query<{ j: string }>("select join_household($1,$2) as j", [token, "Partner"])).rows[0].j);
    expect(joined).toBe(hid);
    await asUser(db, partner, async () => {
      expect((await rows("select first_name, role from members order by first_name")).map((m) => m.role).sort()).toEqual(["admin", "member"]);
      expect(await rows("select * from chores")).toEqual([]);
    });
  });

  it("a used link cannot be used a second time", async () => {
    const stephen = await newUser(db);
    const partner = await newUser(db);
    const third = await newUser(db);
    const hid = await createHousehold(db, stephen);
    const token = await createInvite(db, stephen, hid);
    await asUser(db, partner, () => db.query("select join_household($1,$2)", [token, "Partner"]));
    await expect(asUser(db, third, () => db.query("select join_household($1,$2)", [token, "Third"])))
      .rejects.toThrow(/invite_already_used/);
    expect(await rows("select count(*)::int as n from members")).toEqual([{ n: 2 }]);
  });

  it("a link expires after 7 days (valid on day 6, refused on day 8)", async () => {
    const stephen = await newUser(db);
    const partner = await newUser(db);
    const hid = await createHousehold(db, stephen);
    const day6 = await createInvite(db, stephen, hid);
    await db.exec("update invites set created_at = now() - interval '6 days', expires_at = now() + interval '1 day'");
    await asUser(db, partner, () => db.query("select join_household($1,$2)", [day6, "Partner"])); // still valid
    const late = await newUser(db);
    const day8 = await createInvite(db, stephen, hid);
    await db.exec("update invites set expires_at = now() - interval '1 day' where used_at is null");
    await expect(asUser(db, late, () => db.query("select join_household($1,$2)", [day8, "Late"])))
      .rejects.toThrow(/invite_expired/);
  });

  it("an unknown link adds nobody", async () => {
    const stephen = await newUser(db);
    await createHousehold(db, stephen);
    const stranger = await newUser(db);
    await expect(asUser(db, stranger, () => db.query("select join_household('nope','X')"))).rejects.toThrow(/invite_not_found/);
    expect(await rows("select count(*)::int as n from members")).toEqual([{ n: 1 }]);
  });

  it("the creator cannot join their own household twice", async () => {
    const stephen = await newUser(db);
    const hid = await createHousehold(db, stephen);
    const token = await createInvite(db, stephen, hid);
    await expect(asUser(db, stephen, () => db.query("select join_household($1,$2)", [token, "Stephen"]))).rejects.toThrow(/already_member/);
  });
});

describe("UC-01 AC-03: starter chores are optional and explicit", () => {
  it("creates only the chores that were ticked, unassigned, effort 1", async () => {
    const stephen = await newUser(db);
    await createHousehold(db, stephen, "Home", "UTC", "Stephen", ["Dishes", "Trash", "  ", ""]);
    await asUser(db, stephen, async () => {
      const chores = await rows("select name, effort, state from chores order by name");
      expect(chores).toEqual([
        { name: "Dishes", effort: 1, state: "active" },
        { name: "Trash", effort: 1, state: "active" },
      ]);
    });
  });
  it("creates none when nothing is ticked", async () => {
    const stephen = await newUser(db);
    await createHousehold(db, stephen, "Home", "UTC", "Stephen", []);
    expect(await rows("select count(*)::int as n from chores")).toEqual([{ n: 0 }]);
  });
});

describe("UC-01 EV-01: never expose another household", () => {
  it("a member of household A cannot read B's data, and B's id looks like an id that never existed", async () => {
    const a = await newUser(db);
    const b = await newUser(db);
    const hidA = await createHousehold(db, a, "A-home", "UTC", "A", ["Dishes"]);
    const hidB = await createHousehold(db, b, "B-home", "UTC", "B", ["Secret chore"]);
    await asUser(db, a, async () => {
      expect(await rows("select id from households")).toEqual([{ id: hidA }]);
      expect(await rows("select * from households where id = $1", [hidB])).toEqual([]);
      expect(await rows("select * from members where household_id = $1", [hidB])).toEqual([]);
      expect(await rows("select * from chores where household_id = $1", [hidB])).toEqual([]);
      expect(await rows("select * from audit_entries where household_id = $1", [hidB])).toEqual([]);
      const real = await db.query("select create_invite($1)", [hidB]).then(() => "ok", (e) => String(e.message));
      const fake = await db.query("select create_invite('00000000-0000-0000-0000-00000000dead')").then(() => "ok", (e) => String(e.message));
      expect(real).toMatch(/not_found/);
      expect(real).toBe(fake); // same answer for a real and a made-up id
    });
  });

  it("nobody can write to the tables directly; the app can only go through the functions", async () => {
    const a = await newUser(db);
    const hid = await createHousehold(db, a);
    await asUser(db, a, async () => {
      await expect(db.query("insert into members(household_id,user_id,first_name,role) values ($1,$2,'X','admin')", [hid, a])).rejects.toThrow();
      await expect(db.query("update households set name='x'")).rejects.toThrow();
      await expect(db.query("delete from members")).rejects.toThrow();
      await expect(db.query("select * from invites")).rejects.toThrow(); // invites are private
    });
  });

  it("a signed-out caller cannot run any of the functions or read anything", async () => {
    const a = await newUser(db);
    const hid = await createHousehold(db, a);
    await asUser(db, null, async () => {
      for (const sql of ["select create_household('X','UTC','X','{}')", "select create_invite('" + hid + "')", "select join_household('x','X')", "select is_member('" + hid + "')", "select require_user()"]) {
        await expect(db.query(sql)).rejects.toThrow();
      }
    });
  });

  it("a signed-out caller sees nothing", async () => {
    const a = await newUser(db);
    await createHousehold(db, a);
    await asUser(db, null, async () => {
      await expect(db.query("select * from households")).rejects.toThrow();
    });
  });
});

describe("UC-01 audit", () => {
  it("each step is recorded (policy: audit-everything)", async () => {
    const stephen = await newUser(db);
    const partner = await newUser(db);
    const hid = await createHousehold(db, stephen);
    const token = await createInvite(db, stephen, hid);
    await asUser(db, partner, () => db.query("select join_household($1,$2)", [token, "Partner"]));
    const actions = (await rows("select action from audit_entries order by created_at, action")).map((r) => r.action).sort();
    expect(actions).toEqual(["household.created", "invite.created", "member.joined"]);
  });
});

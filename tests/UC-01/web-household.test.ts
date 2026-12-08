// Unit tests for the screen's pure helpers (UC-01 AC-01 and AC-02 input handling).
import { describe, it, expect } from "vitest";
import { inviteUrl, tokenFromHash, validateSetup, messageForError } from "../../web/src/household";

describe("household-setup helpers", () => {
  it("builds an invite link with the token in the fragment and reads it back", () => {
    const url = inviteUrl("https://chart.example/", "abc123");
    expect(url).toBe("https://chart.example/#/join/abc123");
    expect(tokenFromHash(new URL(url).hash)).toBe("abc123");
    expect(tokenFromHash("#/other")).toBeNull();
  });
  it("rejects an empty household name before calling the server (AC-01)", () => {
    expect(validateSetup({ name: "  ", timeZone: "UTC", firstName: "S", starters: [] })).toMatch(/name/i);
    expect(validateSetup({ name: "Home", timeZone: "UTC", firstName: "S", starters: [] })).toBeNull();
    expect(validateSetup({ name: "Home", timeZone: "Nope/Zone", firstName: "S", starters: [] })).toMatch(/time zone/i);
  });
  it("turns database error codes into plain messages (AC-02)", () => {
    expect(messageForError("invite_already_used")).toMatch(/already used/);
    expect(messageForError("invite_expired")).toMatch(/expired/);
    expect(messageForError("weird")).toMatch(/Something went wrong/);
  });
});

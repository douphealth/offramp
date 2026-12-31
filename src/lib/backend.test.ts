import { afterEach, describe, expect, it, vi } from "vitest";
import { databaseConnected, readLinkEvidence } from "./backend";

const from = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from } }));

const connect = () => {
  vi.stubEnv("VITE_SUPABASE_URL", "https://database.test");
  vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "test-value");
};
const answer = (result: () => Promise<unknown>) =>
  from.mockReturnValue({ select: () => ({ eq: () => ({ maybeSingle: result }) }) });

afterEach(() => {
  vi.unstubAllEnvs();
  from.mockReset();
});

describe("guides without a database", () => {
  it("do not touch the database client when it is not set up", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    expect(databaseConnected()).toBe(false);
    expect(await readLinkEvidence("netflix")).toBe(null);
    expect(from).not.toHaveBeenCalled();
  });
  it("carry on when the database fails", async () => {
    connect();
    answer(() => Promise.reject(new Error("offline")));
    expect(await readLinkEvidence("netflix")).toBe(null);
    from.mockImplementation(() => {
      throw new Error("not set up");
    });
    expect(await readLinkEvidence("netflix")).toBe(null);
  });
  it("show the result when there is one", async () => {
    connect();
    const row = { link_checked_at: "2026-12-30T06:00:00Z", needs_review: false };
    answer(() => Promise.resolve({ data: row }));
    expect(databaseConnected()).toBe(true);
    expect(await readLinkEvidence("netflix")).toEqual(row);
  });
});

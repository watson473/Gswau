// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addToKit, kitCheck } from "@/lib/kit.server";

vi.mock("@/lib/public-client.server", () => ({
  publicClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }),
    }),
  }),
}));

type Call = { path: string; body: unknown };
let calls: Call[];
let failing: string | null;

beforeEach(() => {
  calls = [];
  failing = null;
  vi.stubEnv("KIT_API_KEY", "test");
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const path = url.replace("https://api.kit.com/v4", "");
    calls.push({ path, body: init?.body ? JSON.parse(String(init.body)) : null });
    if (path === failing) return Response.json({ errors: ["no"] }, { status: 500 });
    if (path === "/account") return Response.json({ account: { name: "Test" } });
    if (path === "/tags") return Response.json({ tag: { id: 7, name: "mini course" } });
    if (path === "/subscribers/3/tags") return Response.json({ tags: [{ name: "mini course" }] });
    if (path.startsWith("/subscribers?"))
      return Response.json({
        subscribers: [{ id: 3, email_address: "a@b.co", state: "active", created_at: "" }],
      });
    return Response.json({ subscriber: { id: 3 } });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Kit tag by name", () => {
  it("adds the subscriber, finds the tag by name, then tags the email", async () => {
    expect(await addToKit("a@b.co", "https://x", undefined, { tagName: "mini course" })).toBe(
      "added to kit",
    );
    expect(calls).toEqual([
      { path: "/subscribers", body: { email_address: "a@b.co" } },
      { path: "/tags", body: { name: "mini course" } },
      { path: "/tags/7/subscribers", body: { email_address: "a@b.co" } },
    ]);
  });

  it("reports a tag that could not be applied instead of hiding it", async () => {
    failing = "/tags/7/subscribers";
    await expect(
      addToKit("a@b.co", "https://x", undefined, { tagName: "mini course" }),
    ).rejects.toThrow("500");
  });

  it("leaves other sign-ups untagged", async () => {
    await addToKit("a@b.co", "https://x");
    expect(calls.map((c) => c.path)).toEqual(["/subscribers"]);
  });

  it("shows a subscriber's tags in the admin check", async () => {
    expect((await kitCheck("a@b.co")).tags).toEqual(["mini course"]);
  });
});

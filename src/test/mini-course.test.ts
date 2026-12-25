// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { parseJoinTags, taggedCheckoutUrl } from "@/lib/join-offer";
import { minimumPrice, miniCourseJoinUrl, parseLesson } from "@/lib/mini-course";
import { publicPaths } from "@/lib/sitemap";

const input = (takeHome: string, costs: string, days: string, clients: string) => ({
  takeHome,
  costs,
  days,
  clients,
});

describe("mini course calculator", () => {
  it("matches the example in the lesson", () => {
    expect(minimumPrice(input("5000", "1000", "20", "5"))).toEqual({ ok: true, price: 60 });
    expect(minimumPrice(input("5,000", "1,000", "20", "5"))).toEqual({ ok: true, price: 60 });
  });

  it("rounds up to the cent so the floor is never short", () => {
    expect(minimumPrice(input("1000", "0", "3", "1"))).toEqual({ ok: true, price: 333.34 });
    expect(minimumPrice(input("1.10", "0", "1", "1"))).toEqual({ ok: true, price: 1.1 });
  });

  it("asks for a number instead of showing a wrong price", () => {
    expect(minimumPrice(input("", "", "", "")).ok).toBe(false);
    expect(minimumPrice(input("5000", "", "20", "5")).ok).toBe(false);
    expect(minimumPrice(input("5000", ".", "20", "5")).ok).toBe(false);
    expect(minimumPrice(input("0", "1000", "20", "5")).ok).toBe(false);
    expect(minimumPrice(input("5000", "1000", "0", "5")).ok).toBe(false);
    expect(minimumPrice(input("5000", "1000", "20", "0")).ok).toBe(false);
    expect(minimumPrice(input("5000", "1000", "40", "5")).ok).toBe(false);
  });
});

describe("mini course links", () => {
  it("only opens lessons 1 to 3", () => {
    expect([1, "2", 3].map(parseLesson)).toEqual([1, 2, 3]);
    expect([0, 4, "x", undefined].map(parseLesson)).toEqual(Array(4).fill(undefined));
  });

  it("carries its source from /join to the checkout link", () => {
    const url = new URL(miniCourseJoinUrl);
    expect(url.origin + url.pathname).toBe("https://www.gswau.com/join");
    const tags = parseJoinTags(Object.fromEntries(url.searchParams));
    expect(taggedCheckoutUrl("https://mawgroupofcompanies.gumroad.com/l/membership", tags)).toBe(
      "https://mawgroupofcompanies.gumroad.com/l/membership?utm_source=mini-course&utm_medium=website&utm_campaign=free_price_course",
    );
  });

  it("is in the sitemap", () => {
    expect(publicPaths).toContain("/free-price-course");
  });
});

describe("mini course event names (migration 0007)", () => {
  it("lets a visitor add the counts without an ID, and still blocks server-only events", async () => {
    const db = new PGlite();
    await db.exec(`
      create role anon; create role authenticated; create schema auth;
      create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
      grant usage on schema auth to anon;
      create table public.analytics_events (id bigint generated always as identity primary key,
        name text not null, user_id uuid default auth.uid(), anon_id text);
      grant insert on public.analytics_events to anon;
      alter table public.analytics_events enable row level security;`);
    const sql = readFileSync(
      path.resolve(__dirname, "../../drizzle/migrations/0007_mini_course_events.sql"),
      "utf8",
    );
    await db.exec(sql);
    await db.exec(sql); // safe to run again
    await db.exec("set role anon");
    const add = (name: string) =>
      db.query("insert into public.analytics_events (name) values ($1)", [name]);
    for (const name of ["visit", "signup", "lesson_3", "join_tap"])
      await add(`mini_course_${name}`);
    await add("hero_slide_tap");
    await expect(add("purchase")).rejects.toThrow();
    await expect(add("anything_else")).rejects.toThrow();
    await db.exec("reset role");
    const { rows } = await db.query(
      "select count(*)::int as n from public.analytics_events where user_id is null and anon_id is null",
    );
    expect(rows).toEqual([{ n: 5 }]);
  });
});

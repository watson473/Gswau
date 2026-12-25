import { describe, expect, it } from "vitest";
import en from "@/i18n/locales/en.json";
import { namedReviews } from "@/lib/reviews";
import { shelfBooks } from "@/lib/shelf";

const messages: Record<string, string> = en;

describe("front page shelf", () => {
  it("shows a published book that has a shelf picture, under its live title", () => {
    const [book] = shelfBooks([{ slug: "cut-and-go", title: "Cut and Go, renamed" }]);
    expect(book?.title).toBe("Cut and Go, renamed");
    expect(book?.large).toContain("cut-and-go");
    expect(book?.small).toContain("cut-and-go-sm");
  });

  it("leaves out books with no picture and books that are not published", () => {
    expect(shelfBooks([{ slug: "a-brand-new-book", title: "New" }])).toEqual([]);
    expect(shelfBooks([])).toEqual([]);
  });
});

describe("front page reviews", () => {
  it("keeps named reviews only", () => {
    const names = ["Anonymous", " anonymous ", "", "Ana", null];
    expect(namedReviews(names.map((name) => ({ name })))).toEqual([{ name: "Ana" }]);
  });
});

describe("front page wording", () => {
  it("never carries the author name", () => {
    const shown = Object.entries(messages).filter(([key]) =>
      /^(home\.(meta|hero\.(title|lead|price)|shelf|motion|get|start|voices|price)\b|footer\.aboutHome)/.test(
        key,
      ),
    );
    expect(shown.length).toBeGreaterThan(20);
    for (const [key, text] of shown) expect(text, key).not.toMatch(/a(u)?gustin|\{\{author\}\}/i);
  });
});

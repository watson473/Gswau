import { describe, expect, it } from "vitest";
import { joinLinks, parseJoinTags, taggedCheckoutUrl } from "@/lib/join-offer";
import { publicPaths } from "@/lib/sitemap";

const checkout = "https://mawgroupofcompanies.gumroad.com/l/membership";

describe("join offer tracking", () => {
  it("makes one tagged /join link per platform", () => {
    expect(joinLinks("https://www.gswau.com")).toEqual({
      tiktok:
        "https://www.gswau.com/join?utm_source=tiktok&utm_medium=social&utm_campaign=december_offer",
      instagram:
        "https://www.gswau.com/join?utm_source=instagram&utm_medium=social&utm_campaign=december_offer",
      facebook:
        "https://www.gswau.com/join?utm_source=facebook&utm_medium=social&utm_campaign=december_offer",
    });
  });

  it("carries the platform from /join onto the Gumroad checkout link", () => {
    const tags = parseJoinTags({
      utm_source: "tiktok",
      utm_medium: "social",
      utm_campaign: "december_offer",
    });
    expect(taggedCheckoutUrl(checkout, tags)).toBe(
      `${checkout}?utm_source=tiktok&utm_medium=social&utm_campaign=december_offer`,
    );
  });

  it("fills in medium and campaign when only the source is given", () => {
    expect(taggedCheckoutUrl(checkout, parseJoinTags({ utm_source: "Instagram" }))).toBe(
      `${checkout}?utm_source=instagram&utm_medium=social&utm_campaign=december_offer`,
    );
  });

  it("leaves the checkout link plain without a source, and drops odd values", () => {
    expect(taggedCheckoutUrl(checkout, parseJoinTags({}))).toBe(checkout);
    expect(parseJoinTags({ utm_source: "<script>", utm_medium: 5 })).toEqual({});
    expect(taggedCheckoutUrl("", parseJoinTags({ utm_source: "tiktok" }))).toBe("");
  });

  it("keeps /join out of the sitemap", () => {
    expect(publicPaths).not.toContain("/join" as never);
  });
});

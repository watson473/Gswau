import { describe, expect, it } from "vitest";
import { resolveTheme, themeBootScript } from "@/lib/theme";

describe("theme choice", () => {
  it("is light when nothing valid is saved", () => {
    expect(resolveTheme(null)).toBe("light");
    expect(resolveTheme("other")).toBe("light");
  });

  it("keeps a saved choice", () => {
    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");
  });

  it("does not follow the device setting", () => {
    expect(themeBootScript).not.toContain("prefers-color-scheme");
  });
});

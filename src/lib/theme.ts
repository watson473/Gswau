// The site is white for everyone. The dark version shows only after a visitor picks it with the
// moon button, and that choice is remembered. The device's own dark setting is not followed.
export const THEME_KEY = "gswau_theme";

export type ThemeChoice = "light" | "dark";

export function resolveTheme(saved: string | null): ThemeChoice {
  return saved === "dark" ? "dark" : "light";
}

export function savedTheme(): ThemeChoice | null {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function applyTheme(choice: ThemeChoice | null) {
  const dark = resolveTheme(choice) === "dark";
  document.documentElement.classList.toggle("dark", dark);
}

// Runs in the document head, before first paint, so the page does not flash the wrong theme.
export const themeBootScript = `(function(){try{document.documentElement.classList.toggle("dark",localStorage.getItem("${THEME_KEY}")==="dark");}catch(e){}})();`;

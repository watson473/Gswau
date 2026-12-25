// The free Price Shift mini course at /free-price-course: its calculator, saved place and event counts.

export const miniCoursePath = "/free-price-course";
export const miniCourseSource = "mini-course";
// The tag every mini course sign-up gets in Kit.
export const miniCourseKitTag = "mini course";

// Tagged so Gumroad credits a sale to this course. /join passes the tags on to the checkout link.
export const miniCourseJoinUrl =
  "https://www.gswau.com/join?utm_source=mini-course&utm_medium=website&utm_campaign=free_price_course";

export const miniCourseLessons = [
  "Are you charging too little?",
  "Find your number",
  "Tell your clients",
] as const;

export type LessonNumber = 1 | 2 | 3;

export function parseLesson(value: unknown): LessonNumber | undefined {
  const n = Number(value);
  return n === 1 || n === 2 || n === 3 ? n : undefined;
}

// ---- Calculator ------------------------------------------------------------------------------

export type FloorField = "takeHome" | "costs" | "days" | "clients";
export type FloorInput = Record<FloorField, string>;
export type FloorResult = { ok: true; price: number } | { ok: false; message: string };

export const emptyFloorInput: FloorInput = { takeHome: "", costs: "", days: "", clients: "" };

function readNumber(text: string) {
  const clean = text.replace(/[$,\s]/g, "");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
  return Number(clean);
}

/** (take-home + costs) / days / clients, rounded up to the cent so the floor is never short. */
export function minimumPrice(input: FloorInput): FloorResult {
  const takeHome = readNumber(input.takeHome);
  const costs = readNumber(input.costs);
  const days = readNumber(input.days);
  const clients = readNumber(input.clients);
  if (takeHome === null || costs === null || days === null || clients === null)
    return { ok: false, message: "Fill in all four boxes to see your number." };
  if (takeHome === 0) return { ok: false, message: "Enter a take-home amount above zero." };
  if (days === 0) return { ok: false, message: "Enter at least one working day a month." };
  if (days > 31) return { ok: false, message: "A month has 31 days at most. Check your days." };
  if (clients === 0) return { ok: false, message: "Enter at least one client a day." };
  const exact = (takeHome + costs) / days / clients;
  return { ok: true, price: Math.ceil(Number((exact * 100).toFixed(6))) / 100 };
}

// ---- Saved place -----------------------------------------------------------------------------

const STORAGE_KEY = "gswau_mini_course";
export type MiniCourseProgress = { lesson: LessonNumber; reachedLesson3: boolean };

/** Null until this browser has signed up. The email itself is never stored here. */
export function readProgress(): MiniCourseProgress | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!saved || typeof saved !== "object") return null;
    const { lesson, reachedLesson3 } = saved as Record<string, unknown>;
    return { lesson: parseLesson(lesson) ?? 1, reachedLesson3: reachedLesson3 === true };
  } catch {
    return null;
  }
}

export function saveProgress(progress: MiniCourseProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Private mode can block storage. The lessons still work for this visit.
  }
}

// ---- Event counts ----------------------------------------------------------------------------

export type MiniCourseEvent =
  "mini_course_visit" | "mini_course_signup" | "mini_course_lesson_3" | "mini_course_join_tap";

// Counts only: no email, account or browser ID. This skips the signed-in Supabase client that
// `track` uses, because that one attaches both IDs. `keepalive` lets a join tap finish sending
// while the browser moves on to the next page.
export function countMiniCourse(name: MiniCourseEvent) {
  const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;
  if (!url || !key) return;
  try {
    void fetch(`${url}/rest/v1/analytics_events`, {
      method: "POST",
      keepalive: true,
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ name }),
    }).catch(() => {});
  } catch {
    // Counting must never break the page.
  }
}

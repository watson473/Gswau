import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MiniCourseLessons } from "@/components/MiniCourseLessons";
import { useT } from "@/i18n";
import { author } from "@/lib/catalog";
import {
  countMiniCourse,
  emptyFloorInput,
  miniCourseLessons,
  miniCoursePath,
  miniCourseSource,
  parseLesson,
  readProgress,
  saveProgress,
  type LessonNumber,
  type MiniCourseProgress,
} from "@/lib/mini-course";
import { subscribeNewsletter } from "@/lib/newsletter.functions";
import { breadcrumbList, jsonLdGraph, shareMeta } from "@/lib/share";

const title = "The Price Shift: Free Mini Course";
const intro =
  "Three short lessons to help you raise your price with confidence. It takes about 15 minutes. It is for barbers and stylists who set their own prices.";

export const Route = createFileRoute("/free-price-course")({
  validateSearch: (search: Record<string, unknown>): { lesson?: LessonNumber } => {
    const lesson = parseLesson(search["lesson"]);
    return lesson ? { lesson } : {};
  },
  head: () =>
    shareMeta({
      title: `${title} — GSWAU`,
      socialTitle: title,
      description: intro,
      path: miniCoursePath,
      jsonLd: jsonLdGraph(
        breadcrumbList([
          { name: "Home", path: "/" },
          { name: title, path: miniCoursePath },
        ]),
      ),
    }),
  component: FreePriceCourse,
});

function FreePriceCourse() {
  const { lesson } = Route.useSearch();
  const navigate = Route.useNavigate();
  // Undefined until the browser's saved place has been read, null when it has not signed up.
  const [progress, setProgress] = useState<MiniCourseProgress | null | undefined>(undefined);
  const [checks, setChecks] = useState<boolean[]>([]);
  const [floor, setFloor] = useState(emptyFloorInput);
  const visitCounted = useRef(false);

  useEffect(() => {
    setProgress(readProgress());
    if (visitCounted.current) return;
    visitCounted.current = true;
    countMiniCourse("mini_course_visit");
  }, []);

  // The lesson is in the address, so the phone's back button moves between lessons.
  useEffect(() => {
    if (!progress) return;
    if (!lesson) {
      void navigate({ search: { lesson: progress.lesson }, replace: true });
      return;
    }
    const reachedNow = lesson === 3 && !progress.reachedLesson3;
    if (lesson === progress.lesson && !reachedNow) return;
    if (reachedNow) countMiniCourse("mini_course_lesson_3");
    const next = { lesson, reachedLesson3: progress.reachedLesson3 || reachedNow };
    saveProgress(next);
    setProgress(next);
  }, [lesson, navigate, progress]);

  function start() {
    const first: MiniCourseProgress = { lesson: 1, reachedLesson3: false };
    countMiniCourse("mini_course_signup");
    saveProgress(first);
    setProgress(first);
    void navigate({ search: { lesson: 1 }, replace: true });
  }

  if (progress)
    return (
      <MiniCourseLessons
        lesson={lesson ?? progress.lesson}
        checks={checks}
        onChecks={setChecks}
        floor={floor}
        onFloor={setFloor}
      />
    );

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:py-20">
      <h1 className="text-4xl font-semibold leading-[1.08] sm:text-6xl">{title}</h1>
      <p className="mt-3 text-base text-muted-foreground">by {author.name}</p>
      <p className="mt-6 text-lg leading-relaxed">{intro}</p>

      <SignupForm ready={progress === null} onDone={start} />

      <ol className="mt-10 border-t border-border">
        {miniCourseLessons.map((name, i) => (
          <li key={name} className="flex gap-4 border-b border-border py-4 text-lg">
            <span className="shrink-0 font-semibold text-gold">Lesson {i + 1}</span>
            <span>{name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SignupForm({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { t } = useT();
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      await subscribeNewsletter({
        data: {
          email,
          source: miniCourseSource,
          honeypot,
          pageUrl: window.location.href.slice(0, 1000),
        },
      });
      onDone();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      method="post"
      onSubmit={submit}
      className="relative mt-8 rounded-2xl bg-card p-5 ring-2 ring-gold sm:p-8"
    >
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Company
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>
      <label htmlFor={emailId} className="text-sm font-semibold">
        {t("subscribe.placeholder")}
      </label>
      <input
        id={emailId}
        required
        type="email"
        inputMode="email"
        autoComplete="email"
        maxLength={255}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mt-2 min-h-12 w-full rounded-md border border-input bg-background px-3 text-base focus:border-gold focus:outline-none"
      />
      {/* Off until the page is ready, so an early tap can't send the form the browser's own way. */}
      <button
        type="submit"
        disabled={!ready || status === "sending"}
        className="btn-gold mt-4 w-full py-4"
      >
        {status === "sending" ? "Starting…" : "Start the free course"}
      </button>
      {status === "error" && (
        <p role="alert" className="mt-3 text-sm text-gold">
          {t("subscribe.error")}
        </p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        You'll also get emails from GSWAU. Unsubscribe anytime.{" "}
        <Link to="/privacy" className="underline">
          {t("footer.co.privacy")}
        </Link>
      </p>
    </form>
  );
}

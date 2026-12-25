import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { formatMoney } from "@/lib/catalog";
import {
  countMiniCourse,
  miniCourseJoinUrl,
  miniCourseLessons,
  miniCoursePath,
  minimumPrice,
  type FloorField,
  type FloorInput,
  type LessonNumber,
} from "@/lib/mini-course";

const questions = [
  "Am I consistently delivering work I am proud of?",
  "Are most of my clients happy and coming back?",
  "Am I rushed or overbooked?",
  "Do I know my costs and what I keep?",
  "Have my skills and demand outgrown my price?",
];

const exampleRows = [
  ["Take-home pay you want each month", "$5,000"],
  ["Add monthly business costs", "$1,000"],
  ["Total you must bring in", "$6,000"],
  ["Divide by 20 working days", "$300 a day"],
  ["Divide by 5 clients a day", "$60 a client"],
] as const;

const textMessage =
  "Hey [Client Name], a quick heads-up. Starting [Date], my [service] will be [new price]. This lets me keep investing in my skills and give you the best experience I can. Thank you for your support.";
const bigJumpReply =
  "I understand, and I appreciate you telling me. I have put more into my training, tools and time with each client, and the new price reflects that.";

const calculatorFields: { key: FloorField; label: string; money: boolean }[] = [
  { key: "takeHome", label: "Monthly take-home", money: true },
  { key: "costs", label: "Monthly business costs", money: true },
  { key: "days", label: "Working days a month", money: false },
  { key: "clients", label: "Clients a day", money: false },
];

export function MiniCourseLessons({
  lesson,
  checks,
  onChecks,
  floor,
  onFloor,
}: {
  lesson: LessonNumber;
  checks: boolean[];
  onChecks: (checks: boolean[]) => void;
  floor: FloorInput;
  onFloor: (floor: FloorInput) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(lesson);

  // After "Next lesson", start at the top of the new lesson and tell screen readers where they are.
  useEffect(() => {
    if (shown.current === lesson) return;
    shown.current = lesson;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [lesson]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:py-16">
      <p className="text-sm text-muted-foreground">The Price Shift: Free Mini Course</p>
      <nav aria-label="Lessons" className="mt-3 grid grid-cols-3 gap-2">
        {miniCourseLessons.map((title, i) => (
          <Link
            key={title}
            to={miniCoursePath}
            search={{ lesson: (i + 1) as LessonNumber }}
            aria-label={`Lesson ${i + 1}: ${title}`}
            aria-current={lesson === i + 1 ? "step" : undefined}
            className={`flex min-h-11 items-center justify-center rounded-full text-sm font-semibold ${
              lesson === i + 1 ? "bg-gold-fill text-on-gold" : "bg-card text-foreground"
            }`}
          >
            Lesson {i + 1}
          </Link>
        ))}
      </nav>

      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-8 text-4xl font-semibold leading-[1.1] outline-none sm:text-5xl"
      >
        Lesson {lesson}: {miniCourseLessons[lesson - 1]}
      </h1>

      {lesson === 1 && <LessonOne checks={checks} onChecks={onChecks} />}
      {lesson === 2 && <LessonTwo floor={floor} onFloor={onFloor} />}
      {lesson === 3 && <LessonThree />}

      {lesson < 3 && (
        <Link
          to={miniCoursePath}
          search={{ lesson: (lesson + 1) as LessonNumber }}
          className="btn-gold mt-10 w-full py-4 sm:w-auto"
        >
          Next lesson
        </Link>
      )}
    </div>
  );
}

function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 text-lg leading-relaxed [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-3 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6">
      {children}
    </div>
  );
}

function LessonOne({
  checks,
  onChecks,
}: {
  checks: boolean[];
  onChecks: (checks: boolean[]) => void;
}) {
  return (
    <>
      <Prose>
        <p>
          Undercharging costs more than money. It drains your energy and your time. To make ends
          meet you need more clients, longer hours and fewer days off.
        </p>
        <p>
          Clients rarely stay because you are the cheapest. They stay because they trust you, your
          work is consistent and your chair feels good to sit in.
        </p>
        <h2>Five signs your price is behind</h2>
        <ul>
          <li>You are booked weeks ahead.</li>
          <li>You work long hours and still barely make ends meet.</li>
          <li>Your rent or product costs have gone up.</li>
          <li>Your skills have improved since you set your price.</li>
          <li>New clients say you are surprisingly affordable.</li>
        </ul>
        <p>
          <strong>Wait if</strong> your work has been uneven, you have had several complaints, or
          you are still rebuilding your client base. Fix those first.
        </p>
      </Prose>

      <div className="mt-10 rounded-2xl bg-card p-5 sm:p-8">
        <h2 className="text-2xl font-semibold">Your turn.</h2>
        <p className="mt-1 text-lg">Answer yes or no.</p>
        <div className="mt-4">
          {questions.map((question, i) => (
            <label
              key={question}
              className="flex min-h-14 cursor-pointer items-center gap-4 border-t border-border py-3 text-lg leading-snug"
            >
              <Checkbox
                checked={checks[i] ?? false}
                onCheckedChange={(on) =>
                  onChecks(questions.map((_, j) => (j === i ? on === true : (checks[j] ?? false))))
                }
                className="h-7 w-7 rounded-md bg-background shadow-none [&_svg]:h-5 [&_svg]:w-5"
              />
              <span>{question}</span>
            </label>
          ))}
        </div>
        <p className="mt-4 border-t border-border pt-4 text-lg font-semibold leading-relaxed">
          Three or more yes answers means your price is likely overdue for a change.
        </p>
      </div>
    </>
  );
}

function LessonTwo({
  floor,
  onFloor,
}: {
  floor: FloorInput;
  onFloor: (floor: FloorInput) => void;
}) {
  const id = useId();
  const result = minimumPrice(floor);
  return (
    <>
      <Prose>
        <p>Do not copy the shop down the street. Start with what you need to earn.</p>
        <h2>Example</h2>
      </Prose>
      <table className="mt-4 w-full text-base">
        <thead>
          <tr className="border-b border-border text-left text-sm text-muted-foreground">
            <th scope="col" className="py-2 pr-4 font-semibold">
              Step
            </th>
            <th scope="col" className="py-2 text-right font-semibold">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {exampleRows.map(([step, amount]) => (
            <tr key={step} className="border-b border-border">
              <td className="py-3 pr-4">{step}</td>
              <td className="whitespace-nowrap py-3 text-right font-semibold tabular-nums">
                {amount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Prose>
        <p>
          That $60 is your floor, the least you can charge and still reach your goal. In business
          costs, count rent, products, supplies, card fees, phone, insurance and any taxes you pay.
        </p>
      </Prose>

      <div className="mt-10 rounded-2xl bg-card p-5 sm:p-8">
        <h2 className="text-2xl font-semibold">Your turn.</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {calculatorFields.map((f) => (
            <div key={f.key}>
              <label htmlFor={`${id}-${f.key}`} className="text-sm font-semibold">
                {f.label}
              </label>
              <div className="relative mt-2">
                {f.money && (
                  <span
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  >
                    $
                  </span>
                )}
                <input
                  id={`${id}-${f.key}`}
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={12}
                  value={floor[f.key]}
                  onChange={(e) => {
                    if (/^[\d,]*\.?\d{0,2}$/.test(e.target.value))
                      onFloor({ ...floor, [f.key]: e.target.value });
                  }}
                  className={`min-h-12 w-full rounded-md border border-input bg-background pr-3 text-base focus:border-gold focus:outline-none ${f.money ? "pl-7" : "pl-3"}`}
                />
              </div>
            </div>
          ))}
        </div>
        <div aria-live="polite" className="mt-6 border-t border-border pt-5">
          {result.ok ? (
            <>
              <p className="eyebrow text-gold">Minimum price per client</p>
              <p className="mt-2 break-words font-display text-5xl font-semibold leading-none text-gold-display">
                {formatMoney(result.price).replace(/\.00$/, "")}
              </p>
            </>
          ) : (
            <p className="text-base text-muted-foreground">{result.message}</p>
          )}
        </div>
      </div>

      <Prose>
        <p>
          If your number is higher than what you charge now, you have found your gap. State your new
          price plainly, with no apology.
        </p>
      </Prose>
    </>
  );
}

function LessonThree() {
  return (
    <>
      <Prose>
        <p>
          How you say it matters. You are not asking a favor. You are telling clients about a
          business decision.
        </p>
        <ol>
          <li>
            <strong>Give notice.</strong> Two to four weeks is a good window.
          </li>
          <li>
            <strong>Be clear.</strong> State the date and the change. Skip the long explanation.
          </li>
          <li>
            <strong>Say thank you.</strong> Their loyalty helped you grow.
          </li>
        </ol>
      </Prose>
      <Message title="Text message to copy" text={textMessage} />
      <Message title={'If a client says, "That\'s a big jump"'} text={bigJumpReply} />
      <Prose>
        <p>
          Some clients may leave. That is normal, and it can open your chair to clients who value
          your work.
        </p>
        <p>
          <strong>Your turn.</strong> Pick your date, fill in the message and save it on your phone.
        </p>
      </Prose>

      <div className="mt-12 rounded-2xl bg-card p-5 sm:p-8">
        <h2 className="text-3xl font-semibold">What comes next</h2>
        <p className="mt-4 text-lg leading-relaxed">
          You have your answer, your floor and your message. The full course,{" "}
          <strong>The Price Shift</strong>, goes further: handling pushback, keeping your best
          clients and planning your next increase.
        </p>
        <p className="mt-4 text-lg leading-relaxed">
          It is $97 on its own, or included with a GSWAU membership.
        </p>
        <a
          href={miniCourseJoinUrl}
          onClick={() => countMiniCourse("mini_course_join_tap")}
          className="btn-gold mt-6 w-full py-4 sm:w-auto"
        >
          Join at gswau.com
        </a>
      </div>
    </>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Browsers inside social apps can block the clipboard; the older way usually still works.
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }
}

function Message({ title, text }: { title: string; text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const id = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(id);
  }, [state]);

  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3 rounded-2xl bg-card p-5">
        <blockquote className="text-lg leading-relaxed">{text}</blockquote>
        <button
          type="button"
          aria-label={`Copy: ${title}`}
          onClick={async () => setState((await copyText(text)) ? "copied" : "failed")}
          className="btn-ghost mt-4 min-h-11 gap-2"
        >
          {state === "copied" ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {state === "copied" ? "Copied" : "Copy"}
        </button>
        <p role="status" className={state === "failed" ? "mt-3 text-sm" : "sr-only"}>
          {state === "copied" && "Copied"}
          {state === "failed" && "Copy did not work here. Press and hold the message to copy it."}
        </p>
      </div>
    </div>
  );
}

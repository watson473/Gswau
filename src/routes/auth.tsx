import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { getMfaState } from "@/lib/mfa";
import { track } from "@/lib/analytics";
import { shareMeta } from "@/lib/share";

const safe = (p?: string) => (p && p.startsWith("/") && !p.startsWith("//") ? p : "/account");

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () =>
    shareMeta({
      title: "Sign in — GSWAU",
      description: "Sign in to GSWAU to read your books and take your courses.",
      path: "/auth",
      extraMeta: [{ name: "robots", content: "noindex" }],
    }),
  component: AuthPage,
});

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const target = safe(redirect);

  useEffect(() => {
    // Accounts with two-step sign-in go to the code step before anything else. These replace the
    // sign-in page, so going back afterwards does not bounce forward again.
    const go = async () => {
      const { needsCode } = await getMfaState();
      if (needsCode) navigate({ to: "/mfa", search: { redirect: target }, replace: true });
      else navigate({ to: target, replace: true });
    };
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) void go();
    });
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === "SIGNED_IN" && s) void go();
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate, target]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
    } else if (mode === "up") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + target, data: { full_name: name } },
      });
      if (!error) track("signup");
      setMsg(error ? error.message : "Check your email to confirm your account.");
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setMsg(error ? error.message : "Check your email for a reset link.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16 sm:py-24">
      <h1 className="text-4xl font-semibold">
        {mode === "up" ? "Create your account" : mode === "forgot" ? "Reset password" : "Sign in"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Use the same email you bought with to unlock your books.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        {mode === "up" && (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            maxLength={100}
            className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm"
          />
        )}
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm"
        />
        {mode !== "forgot" && (
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (8+ characters)"
            className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm"
          />
        )}
        <button disabled={busy} className="btn-gold w-full">
          {busy
            ? "Please wait…"
            : mode === "up"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : "Sign in"}
        </button>
      </form>
      {msg && <p className="mt-4 text-sm">{msg}</p>}
      <div className="mt-6 flex justify-between text-sm">
        {mode === "in" ? (
          <button className="underline" onClick={() => setMode("up")}>
            Create an account
          </button>
        ) : (
          <button className="underline" onClick={() => setMode("in")}>
            Back to sign in
          </button>
        )}
        {mode === "in" && (
          <button className="underline" onClick={() => setMode("forgot")}>
            Forgot password?
          </button>
        )}
      </div>
    </div>
  );
}

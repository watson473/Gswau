import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { miniCourseKitTag, miniCourseSource } from "./mini-course";
import { assertAdmin } from "./admin-gumroad.functions";

const emailInput = z.object({ email: z.string().trim().toLowerCase().email().max(255) });

// Admin > Email list: checks the Kit key and looks the email up on Kit (changes nothing).
export const checkKit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ email: z.string().trim().toLowerCase().max(255) }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { kitCheck } = await import("./kit.server");
    return kitCheck(data.email || null);
  });

// Admin > Email list: sends one email to Kit now and reports Kit's answer, errors included.
// An email that signed up through the free mini course gets its tag too.
export const sendToKit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => emailInput.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { addToKit } = await import("./kit.server");
    try {
      const { count } = await context.supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .eq("email", data.email)
        .eq("source", miniCourseSource);
      const origin = new URL(getRequest().url).origin;
      const extras = count ? { tagName: miniCourseKitTag } : undefined;
      return { result: await addToKit(data.email, origin, undefined, extras) };
    } catch (err) {
      return { result: `failed: ${err instanceof Error ? err.message : String(err)}` };
    }
  });

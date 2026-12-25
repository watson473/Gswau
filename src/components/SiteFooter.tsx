import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { GraduationCap, Headphones, Mail, Mic } from "lucide-react";
import { GoldText } from "@/components/GoldText";
import { Logo } from "@/components/SiteChrome";
import { socialIconPaths } from "@/components/socialIcons";
import { author } from "@/lib/catalog";
import { socialProfiles } from "@/lib/share";
import { podcastName } from "@/lib/podcast";
import { useKitNewsletter } from "@/components/useKitNewsletter";
import { KIT_FORM_ACTION } from "@/lib/kit-form";
import { useT } from "@/i18n";

const usefulLinks = [
  { to: "/library", key: "nav.library" },
  { to: "/programs", key: "nav.programs" },
  { to: "/pricing", key: "nav.pricing" },
  { to: "/blog", key: "nav.blog" },
] as const;

const resources = [
  { to: "/library", key: "footer.res.audiobooks", Icon: Headphones },
  { to: "/courses", key: "footer.res.courses", Icon: GraduationCap },
  { to: "/podcast", key: "footer.res.podcast", Icon: Mic },
] as const;

const companyLinks = [
  { key: "footer.co.about", to: "/about" },
  { key: "footer.co.contact", to: "/contact" },
  { key: "footer.co.faq", to: "/faq" },
  { key: "footer.co.terms", to: "/terms" },
  { key: "footer.co.privacy", to: "/privacy" },
  { key: "footer.co.refunds", to: "/refunds" },
] as const;

export function SiteFooter() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const home = pathname === "/";
  return (
    <>
      {/* On the homepage the price section above is already gray, so the strip is white there. */}
      <NewsletterStrip gray={!home} />
      <Footer home={home} />
    </>
  );
}

function NewsletterStrip({ gray }: { gray: boolean }) {
  const { t } = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const { state, guardUrl, errorMessage, submit } = useKitNewsletter("footer");
  const field =
    "w-full rounded-full border border-input bg-background px-5 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none";

  return (
    <section
      id="newsletter"
      className={`${gray ? "section-gray px-5" : "scroll-mt-16"} py-16 sm:py-24`}
    >
      <div
        className={`mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-10 ${gray ? "" : "px-5"}`}
      >
        <div>
          <div className="eyebrow text-gold">{t("footer.news.eyebrow")}</div>
          <h2 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
            <GoldText text={t("footer.news.title")} />
          </h2>
        </div>
        {state === "done" ? (
          <p role="status" className="text-lg font-semibold text-gold">
            {t("subscribe.confirm")}
          </p>
        ) : state === "check" && guardUrl ? (
          <div>
            <p role="status" className="text-sm font-semibold text-gold">
              {t("subscribe.check")}
            </p>
            <iframe
              title="Security check"
              src={guardUrl}
              className="mt-3 h-[520px] w-full max-w-md rounded-md border border-border bg-white"
            />
          </div>
        ) : (
          <form
            action={KIT_FORM_ACTION}
            method="post"
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={async (e) => {
              e.preventDefault();
              await submit(email, name);
            }}
          >
            <input
              type="text"
              name="fields[first_name]"
              autoComplete="given-name"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("footer.news.name")}
              aria-label={t("footer.news.name")}
              className={field}
            />
            <input
              required
              type="email"
              name="email_address"
              autoComplete="email"
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("subscribe.placeholder")}
              aria-label={t("subscribe.placeholder")}
              className={field}
            />
            <button className="btn-gold shrink-0" disabled={state === "sending"}>
              {state === "sending" ? t("subscribe.sending") : t("footer.news.button")}
            </button>
          </form>
        )}
        {state === "error" && (
          <p role="alert" className="text-sm text-gold lg:col-start-2">
            {errorMessage ?? t("subscribe.error")}
          </p>
        )}
      </div>
    </section>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="eyebrow mb-5 text-gold">{children}</h3>;
}

function Footer({ home }: { home: boolean }) {
  const { t } = useT();
  const link = "text-white/70 transition hover:text-gold";
  return (
    <footer className="dark bg-footer text-sm text-white/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.2fr_1fr]">
        <div>
          <Link to="/" className="flex items-center gap-3">
            <Logo size={48} />
            <span className="font-display text-2xl text-white">GSWAU</span>
          </Link>
          <p className="mt-5 max-w-xs leading-relaxed">
            {home ? t("footer.aboutHome") : t("footer.about", { author: author.name })}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {socialProfiles.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full text-gold ring-1 ring-gold/40 transition duration-300 hover:bg-gold-fill hover:text-on-gold"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path d={socialIconPaths[s.name]} fill="currentColor" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t("footer.useful")}>
          <Heading>{t("footer.useful")}</Heading>
          <ul className="space-y-3">
            {usefulLinks.map((l) => (
              <li key={l.key}>
                <Link to={l.to} className={link}>
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("footer.resources")}>
          <Heading>{t("footer.resources")}</Heading>
          <ul className="space-y-3">
            {resources.map(({ to, key, Icon }) => (
              <li key={key}>
                <Link to={to} className={`${link} inline-flex items-center gap-3`}>
                  <Icon className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  {t(key, { podcast: podcastName })}
                </Link>
              </li>
            ))}
            <li>
              <a href="#newsletter" className={`${link} inline-flex items-center gap-3`}>
                <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                {t("footer.res.newsletter")}
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-label={t("footer.company")}>
          <Heading>{t("footer.company")}</Heading>
          <ul className="space-y-3">
            {companyLinks.map((l) => (
              <li key={l.key}>
                <Link to={l.to} className={link}>
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/15 pb-[env(safe-area-inset-bottom)]">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-white/60">
          {t("footer.copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}

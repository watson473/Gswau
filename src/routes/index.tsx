import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Headphones,
  Mic,
  Newspaper,
  Video,
} from "lucide-react";
import { author, bookCount } from "@/lib/catalog";
import {
  episodesQuery,
  lessonCountQuery,
  postsQuery,
  productsQuery,
  settingsQuery,
  testimonialsQuery,
  type Product,
} from "@/lib/catalog.functions";
import type { PodcastEpisode } from "@/lib/podcast";
import { BookCard, Stars } from "@/components/Cards";
import { GoldText } from "@/components/GoldText";
import { HeroNewsletter } from "@/components/HeroNewsletter";
import { HeroShowcase } from "@/components/HeroShowcase";
import { LatestPodcasts } from "@/components/LatestPodcasts";
import { LatestPosts } from "@/components/LatestPosts";
import { NewRibbon } from "@/components/NewRibbon";
import { PricingPlans } from "@/components/Pricing";
import { Slider } from "@/components/Slider";
import { createTranslator, defaultLocale, useT } from "@/i18n";
import { isNewlyPublished, NEW_WINDOW_DAYS } from "@/lib/new-drop";
import { originFromMatches, shareMeta } from "@/lib/share";
import { VIDEOS_TAB_LAUNCHED_AT } from "@/lib/videos";

const t0 = createTranslator(defaultLocale);

// Member photos for the trust strip, once there are real ones (with their permission). They appear
// inside the gold pill. It stays text only until then: no stock or made-up faces.
const memberPhotos: string[] = [];

export const Route = createFileRoute("/")({
  head: ({ loaderData, matches }) => {
    const description = t0("home.meta.description", {
      count: loaderData ? bookCount(loaderData[0]) : 23,
    });
    return shareMeta({
      title: t0("home.meta.title"),
      description,
      path: "/",
      assetOrigin: originFromMatches(matches),
    });
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(productsQuery),
      context.queryClient.ensureQueryData(testimonialsQuery),
      context.queryClient.ensureQueryData(episodesQuery),
      context.queryClient.ensureQueryData(settingsQuery),
      context.queryClient.ensureQueryData(postsQuery),
      context.queryClient.ensureQueryData(lessonCountQuery),
    ]),
  component: Index,
});

function Index() {
  const { t } = useT();
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: testimonials } = useSuspenseQuery(testimonialsQuery);
  const { data: episodes } = useSuspenseQuery(episodesQuery);
  const { data: posts } = useSuspenseQuery(postsQuery);
  const { data: lessons } = useSuspenseQuery(lessonCountQuery);

  const audiobooks = products.filter((p) => p.type === "ebook" || p.type === "audiobook");
  const courses = products.filter((p) => p.type === "course");
  const newest = [...audiobooks]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 6);
  const phoneBook = audiobooks.find((p) => p.is_featured) ?? audiobooks[0];
  const stats = [
    { key: "home.trust.audiobooks", count: bookCount(products) },
    { key: "home.trust.courses", count: courses.length },
    { key: "home.trust.lessons", count: lessons },
    { key: "home.trust.posts", count: posts.length },
  ].filter((s) => s.count > 0);

  return (
    <div>
      <Hero book={phoneBook} courses={courses} episodes={episodes} />
      <TrustStrip stats={stats} />
      <ResourcesAndNewest newest={newest} />
      <PremiumCourses courses={courses} />
      <LatestPosts posts={posts} />
      <LatestPodcasts episodes={episodes} />

      {testimonials.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5">
            <SectionHead eyebrow={t("home.reviews.eyebrow")} title={t("home.reviews.title")} />
            <div
              className={`mt-10 grid gap-6 ${
                testimonials.length < 3 ? "max-w-2xl" : "md:grid-cols-3"
              }`}
            >
              {testimonials.map((r) => (
                <blockquote key={r.id} className="tile tile-hover rounded-2xl p-6">
                  <Stars n={r.rating} />
                  <p className="mt-3 font-display text-xl italic">“{r.quote}”</p>
                  <footer className="mt-3 text-sm text-muted-foreground">
                    {r.name}
                    {r.location ? `, ${r.location}` : ""}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-5">
          <div className="text-center">
            <div className="eyebrow text-gold">{t("home.pricing.eyebrow")}</div>
            <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">
              <GoldText text={t("home.pricing.title")} />
            </h2>
          </div>
          <div className="mx-auto mt-10 max-w-3xl">
            <PricingPlans />
          </div>
        </div>
      </section>

      <section className="section-gray px-5 py-16 sm:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">
              <GoldText text={t("home.calc.title")} />
            </h2>
            <p className="mt-2 text-muted-foreground">{t("home.calc.line")}</p>
          </div>
          <Link to="/calculator" className="btn-ghost shrink-0">
            {t("home.cta.calculator")}
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHead({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="eyebrow text-gold">{eyebrow}</div>
        <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">
          <GoldText text={title} />
        </h2>
      </div>
      {action}
    </div>
  );
}

function Hero({
  book,
  courses,
  episodes,
}: {
  book: Product | undefined;
  courses: Product[];
  episodes: PodcastEpisode[];
}) {
  const { t } = useT();
  return (
    <section className="overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:py-24 sm:py-24 lg:grid-cols-[1.15fr_auto_0.85fr] lg:items-center lg:gap-14 lg:py-32">
        <div data-no-reveal>
          <div className="eyebrow text-gold">{t("home.hero.eyebrow")}</div>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
            <GoldText text={t("home.hero.welcome")} />
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-foreground sm:text-xl">
            <GoldText text={t("home.hero.line")} />
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/pricing" className="btn-gold">
              {t("home.cta.membership")}
            </Link>
            <Link to="/about" className="btn-ghost">
              {t("home.cta.learnMore")}
            </Link>
          </div>
          <HeroNewsletter />
        </div>

        <HeroShowcase book={book} courses={courses} episodes={episodes} />

        <div data-no-reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Link to="/courses" className="tile group block rounded-2xl p-6">
            <GraduationCap className="h-7 w-7 text-gold" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-semibold transition group-hover:text-gold">
              {t("home.tile.invest.title")}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t("home.tile.invest.body", { author: author.name })}
            </p>
          </Link>
          <div className="tile tile-hover rounded-2xl p-6">
            <Mic className="h-7 w-7 text-gold" aria-hidden="true" />
            <h2 className="mt-3 text-2xl font-semibold">{t("home.tile.content.title")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t("home.tile.content.body")}
            </p>
            <div className="mt-3 flex gap-5 text-sm font-semibold text-gold">
              <Link to="/podcast" className="inline-flex items-center gap-1 hover:underline">
                {t("home.tile.content.podcast")}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link to="/blog" className="inline-flex items-center gap-1 hover:underline">
                {t("home.tile.content.blog")}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustStrip({ stats }: { stats: { key: string; count: number }[] }) {
  const { t } = useT();
  const middle = Math.ceil(stats.length / 2);
  const stat = (s: { key: string; count: number }) => (
    <div key={s.key} className="text-center">
      <div className="font-display text-4xl font-semibold leading-none text-gold-display">
        {s.count}
      </div>
      <div className="mt-1 text-sm text-muted-foreground">{t(s.key, { count: s.count })}</div>
    </div>
  );
  return (
    <section className="section-gray">
      <div className="mx-auto grid max-w-6xl grid-cols-2 items-center gap-x-6 gap-y-8 px-5 py-12 lg:flex lg:justify-between">
        <div className="order-2 col-span-2 grid grid-cols-2 gap-6 lg:order-none lg:flex lg:gap-12">
          {stats.slice(0, middle).map(stat)}
        </div>
        <div className="order-1 col-span-2 flex justify-center lg:order-none">
          <Link
            to="/calculator"
            className="group inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-gold-fill px-6 py-3 text-center text-sm font-semibold leading-snug text-on-gold transition duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {memberPhotos.length > 0 && (
              <span className="hidden shrink-0 -space-x-2 sm:flex">
                {memberPhotos.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    width={28}
                    height={28}
                    loading="lazy"
                    className="h-7 w-7 rounded-full object-cover ring-2 ring-background"
                  />
                ))}
              </span>
            )}
            <span className="text-balance">{t("home.trust.pill")}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
        <div className="order-3 col-span-2 grid grid-cols-2 gap-6 lg:order-none lg:flex lg:gap-12">
          {stats.slice(middle).map(stat)}
        </div>
      </div>
    </section>
  );
}

function ResourcesAndNewest({ newest }: { newest: Product[] }) {
  const { t } = useT();
  const { data: episodes } = useSuspenseQuery(episodesQuery);
  const podcastIsNew = isNewlyPublished(episodes[0]?.publishedAt);
  const videosTabIsNew = isNewlyPublished(VIDEOS_TAB_LAUNCHED_AT);
  const resources = [
    { to: "/library", key: "home.resources.audiobooks", Icon: Headphones },
    { to: "/courses", key: "home.resources.courses", Icon: GraduationCap },
    { to: "/podcast", key: "home.resources.podcast", Icon: Mic },
    { to: "/videos", key: "home.resources.videos", Icon: Video },
    { to: "/blog", key: "home.resources.blog", Icon: Newspaper },
  ] as const;
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[300px_1fr] lg:items-start">
        <aside className="tile rounded-2xl p-6 lg:sticky lg:top-24">
          <h2 className="text-3xl font-semibold leading-tight">
            <GoldText text={t("home.resources.title")} />
          </h2>
          <ul className="mt-5 space-y-1">
            {resources.map(({ to, key, Icon }) => (
              <li key={key}>
                <Link
                  to={to}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2.5 font-semibold transition hover:bg-secondary hover:text-gold"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-background text-gold transition group-hover:bg-gold-fill group-hover:text-on-gold">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    {to === "/videos" && videosTabIsNew && (
                      <NewRibbon hint={t("badge.new.tab", { days: NEW_WINDOW_DAYS })} />
                    )}
                    {to === "/podcast" && podcastIsNew && <NewRibbon />}
                    <span className="whitespace-nowrap">{t(key)}</span>
                  </span>
                  <ChevronRight
                    className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0">
          <SectionHead
            eyebrow={t("home.newest.eyebrow")}
            title={t("home.newest.title")}
            action={
              <Link to="/library" className="btn-ghost shrink-0 !py-2.5">
                {t("home.newest.viewAll")}
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-6">
            {newest.map((b) => (
              <BookCard key={b.id} b={b} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PremiumCourses({ courses }: { courses: Product[] }) {
  const { t } = useT();
  if (courses.length === 0) return null;
  return (
    <section className="section-gray py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead eyebrow={t("home.courses.eyebrow")} title={t("home.courses.title")} />
        <div className="mt-10">
          <Slider
            slideClass="basis-[82%] sm:basis-[46%] lg:basis-[40%]"
            label={t("slider.courses")}
            arrows
          >
            {courses.map((c) => (
              <BookCard key={c.id} b={c} />
            ))}
          </Slider>
        </div>
        <div className="mt-10 text-center">
          <Link to="/courses" className="btn-gold">
            {t("home.courses.viewAll")}
          </Link>
        </div>
      </div>
    </section>
  );
}

import { Fragment, useState } from "react";
import { createFileRoute, Link, type LinkProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { bookCount, formatPlanAmount, membershipPrices } from "@/lib/catalog";
import {
  lessonCountQuery,
  productsQuery,
  settingsQuery,
  testimonialsQuery,
  type Product,
} from "@/lib/catalog.functions";
import { BookShelf } from "@/components/BookShelf";
import { Stars } from "@/components/Cards";
import { GoldText } from "@/components/GoldText";
import { PlayRing, RisingPrices, SoundBars } from "@/components/HomeMotifs";
import { PricingPlans } from "@/components/Pricing";
import { useAuth } from "@/hooks/useAuth";
import { createTranslator, defaultLocale, useT } from "@/i18n";
import { imageSrc } from "@/lib/display";
import { namedReviews } from "@/lib/reviews";
import { originFromMatches, shareMeta } from "@/lib/share";
import { shelfBooks } from "@/lib/shelf";

// Photos for "what members get" and the courses. Pexels License: free to use, no credit needed.
// listen: https://www.pexels.com/photo/6700117/
// learn:  https://www.pexels.com/photo/7584771/
// raise:  https://www.pexels.com/photo/32351038/
// barbers: https://www.pexels.com/photo/7697429/
import barbersSmall from "@/assets/home/barbers-720.webp";
import barbersLarge from "@/assets/home/barbers-1200.webp";
import listenSmall from "@/assets/home/listen-720.webp";
import listenLarge from "@/assets/home/listen-1200.webp";
import learnSmall from "@/assets/home/learn-720.webp";
import learnLarge from "@/assets/home/learn-1200.webp";
import raiseSmall from "@/assets/home/raise-720.webp";
import raiseLarge from "@/assets/home/raise-1200.webp";

const t0 = createTranslator(defaultLocale);

const courseCount = (products: Product[]) => products.filter((p) => p.type === "course").length;

export const Route = createFileRoute("/")({
  head: ({ loaderData, matches }) => {
    const products = loaderData?.[0];
    const description = t0("home.meta.description", {
      count: products ? bookCount(products) : 23,
      courses: products ? courseCount(products) : 3,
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
      context.queryClient.ensureQueryData(settingsQuery),
      context.queryClient.ensureQueryData(lessonCountQuery),
    ]),
  component: Index,
});

const h2 = "text-[clamp(2.125rem,4.6vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em]";

function Index() {
  const { t } = useT();
  const [paused, setPaused] = useState(false);
  const { data: products } = useSuspenseQuery(productsQuery);
  const books = bookCount(products);

  return (
    <div data-motion={paused ? "paused" : undefined}>
      <Hero />
      <BookShelf books={shelfBooks(products)} count={books} />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 pt-3">
        <Link to="/library" className="py-2.5 underline underline-offset-4 !text-foreground">
          {t("home.shelf.all", { count: books })}
        </Link>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          className="min-h-11 px-1 text-muted-foreground transition hover:text-foreground motion-reduce:hidden"
        >
          {paused ? t("home.motion.play") : t("home.motion.pause")}
        </button>
      </div>
      <WhatMembersGet books={books} courses={courseCount(products)} />
      <StartWithACourse courses={products.filter((p) => p.type === "course")} />
      <Reviews />
      <Price />
    </div>
  );
}

function Hero() {
  const { t, locale } = useT();
  const { isMember } = useAuth();
  return (
    <section className="px-5 pt-16 text-center sm:pt-20 lg:pt-24">
      <h1 className="mx-auto max-w-[960px] text-[clamp(2.125rem,10.4vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.025em] sm:text-[clamp(3rem,7.4vw,5.75rem)]">
        {/* Each sentence stays whole: three lines on a phone, two on a wide screen. */}
        {t("home.hero.title")
          .split("|")
          .map((line) => (
            <Fragment key={line}>
              <span className="block whitespace-nowrap sm:inline">{line.trim()}</span>{" "}
            </Fragment>
          ))}
      </h1>
      <p className="mx-auto mt-7 max-w-[560px] text-balance text-xl leading-snug text-muted-foreground sm:text-[1.375rem]">
        {t("home.hero.lead")}
      </p>
      <Link
        to={isMember ? "/account" : "/pricing"}
        className="btn-gold mt-9 !px-8 !py-4 !text-[1.1875rem]"
      >
        {isMember ? t("pricing.openLibrary") : t("home.cta.membership")}
      </Link>
      {/* Members see no price. The line keeps its height, so nothing jumps when they are known. */}
      <p className="mt-3.5 min-h-6 text-base text-muted-foreground">
        {!isMember &&
          t("home.hero.price", { price: formatPlanAmount(membershipPrices.monthly, locale) })}
      </p>
    </section>
  );
}

function WhatMembersGet({ books, courses }: { books: number; courses: number }) {
  const { t } = useT();
  const { data: lessons } = useSuspenseQuery(lessonCountQuery);
  const items = [
    {
      link: { to: "/library" },
      photo: { small: listenSmall, large: listenLarge },
      sign: <SoundBars />,
      label: t("home.get.audiobooks.label"),
      title: t("home.get.audiobooks", { count: books }),
      line: t("home.get.audiobooks.line"),
    },
    {
      link: { to: "/courses" },
      photo: { small: learnSmall, large: learnLarge },
      sign: <PlayRing />,
      label: t("home.get.courses.label"),
      title: t("home.get.courses", { count: courses }),
      line: t("home.get.courses.line", { count: lessons }),
    },
    {
      link: { to: "/library/$slug", params: { slug: "the-price-shift-course" } },
      photo: { small: raiseSmall, large: raiseLarge },
      sign: <RisingPrices />,
      label: t("home.get.priceShift.label"),
      title: t("home.get.priceShift"),
      line: t("home.get.priceShift.line"),
    },
  ] satisfies ({ link: LinkProps } & Record<string, unknown>)[];
  return (
    <section className="pt-24 sm:pt-28">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className={`max-w-[720px] text-balance ${h2}`}>
          <GoldText text={t("home.get.title")} />
        </h2>
        <div className="mt-10 grid gap-6 sm:mt-14 sm:grid-cols-3 sm:gap-4 lg:gap-6">
          {items.map((item) => (
            <Link
              key={item.title}
              {...item.link}
              className="tile group flex flex-col overflow-hidden rounded-2xl"
            >
              {/* The photo sits beside the words that say the same thing, so it needs no alt text. */}
              <div className="overflow-hidden">
                <img
                  src={item.photo.large}
                  srcSet={`${item.photo.small} 720w, ${item.photo.large} 1200w`}
                  sizes="(min-width: 1152px) 355px, (min-width: 640px) 31vw, calc(100vw - 40px)"
                  alt=""
                  width={1200}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="relative flex-1 px-5 pb-7 pt-10 lg:px-7 lg:pb-8 lg:pt-11">
                <span className="absolute -top-8 left-5 grid h-16 w-16 place-items-center rounded-full bg-gold-fill ring-4 ring-card lg:left-7">
                  {item.sign}
                </span>
                <span className="eyebrow block text-gold">{item.label}</span>
                <h3 className="mt-2 text-2xl font-semibold leading-tight transition group-hover:text-gold lg:text-[1.75rem]">
                  {item.title}
                </h3>
                <p className="mt-2 text-muted-foreground lg:text-lg">{item.line}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function StartWithACourse({ courses }: { courses: Product[] }) {
  const { t } = useT();
  if (courses.length === 0) return null;
  // A course added later has no line of its own yet, so it shows its subtitle.
  const line = (c: Product) => {
    const key = `home.start.${c.slug}`;
    const text = t(key);
    return text === key ? c.subtitle : text;
  };
  return (
    <section className="pt-28 sm:pt-32">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-5 lg:grid-cols-2 lg:items-center">
        {/* A touch darker, so the bright window does not melt into the white page. */}
        <img
          src={barbersLarge}
          srcSet={`${barbersSmall} 720w, ${barbersLarge} 1200w`}
          sizes="(min-width: 1152px) 524px, (min-width: 1024px) 46vw, calc(100vw - 40px)"
          alt={t("home.start.photoAlt")}
          width={1200}
          height={960}
          loading="lazy"
          decoding="async"
          className="w-full rounded-2xl brightness-[.92]"
        />
        <div>
          <h2 className={`mb-10 ${h2}`}>{t("home.start.title")}</h2>
          <ul>
            {courses.map((c) => (
              <li key={c.id} className="border-t-2 border-foreground">
                <Link
                  to="/library/$slug"
                  params={{ slug: c.slug }}
                  className="group flex items-center gap-5 py-6"
                >
                  {c.cover_image_url && (
                    <img
                      src={imageSrc(c.cover_image_url, 200)}
                      alt=""
                      width={80}
                      height={80}
                      loading="lazy"
                      decoding="async"
                      className="h-20 w-20 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="block font-display text-2xl font-semibold leading-tight tracking-[-0.022em] transition group-hover:text-gold sm:text-[1.75rem]">
                      {c.title}
                    </span>
                    <span className="mt-1.5 block text-lg text-muted-foreground">{line(c)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            to="/courses"
            className="inline-block py-2.5 underline underline-offset-4 !text-foreground"
          >
            {t("home.courses.viewAll")}
          </Link>
        </div>
      </div>
    </section>
  );
}

// Real reviews with a name on them. The section is not shown until there is one.
function Reviews() {
  const { t } = useT();
  const { data } = useSuspenseQuery(testimonialsQuery);
  const reviews = namedReviews(data);
  if (reviews.length === 0) return null;
  return (
    <section className="pt-28 sm:pt-32">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className={h2}>{t("home.voices.title")}</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {reviews.map((r) => (
            <blockquote key={r.id}>
              <Stars n={r.rating} />
              <p className="mt-3 text-2xl leading-snug">{r.quote}</p>
              <footer className="mt-3 text-lg text-muted-foreground">
                {r.name}
                {r.location ? `, ${r.location}` : ""}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Price() {
  const { t } = useT();
  const [before, link, after] = t("home.price.notReady").split("*");
  return (
    <section className="section-gray mt-28 px-5 py-24 sm:mt-32 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <h2 className={`text-center ${h2}`}>{t("home.price.title")}</h2>
        <div className="mt-12 sm:mt-14">
          <PricingPlans />
        </div>
        <p className="mt-8 text-center">
          <Link to="/refunds" className="underline underline-offset-4 !text-foreground">
            {t("home.price.promise")}
          </Link>
        </p>
        <p className="mt-6 text-center text-lg">
          {before}
          <Link to="/calculator" className="underline underline-offset-4 !text-foreground">
            {link}
          </Link>
          {after}
        </p>
      </div>
    </section>
  );
}

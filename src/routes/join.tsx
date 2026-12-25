import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productQuery, settingsQuery } from "@/lib/catalog.functions";
import { originFromMatches, shareMeta } from "@/lib/share";
import { parseJoinTags, taggedCheckoutUrl } from "@/lib/join-offer";
import { annualCheckoutUrl } from "@/components/Pricing";
import { Logo } from "@/components/SiteChrome";
import { formatMoney, formatPlanAmount, membershipPrices } from "@/lib/catalog";

// December offer page for social posts. It has its own bare layout (no header, footer or menus,
// see __root.tsx) so the only thing to do here is press the button. Not listed in the sitemap.
const courseSlug = "the-price-shift-course";

const headline = "Raise your prices in January, without losing your regulars.";
const offer =
  "Join GSWAU for $19.99 a month. The Price Shift course ($97 on its own) is included, along with 23 audiobooks and every course.";

const yearlyPrice = formatPlanAmount(membershipPrices.annual);
const yearlyPerMonth = formatMoney(membershipPrices.annual / 12);

export const Route = createFileRoute("/join")({
  validateSearch: parseJoinTags,
  head: ({ matches }) => {
    const share = shareMeta({
      title: "Join GSWAU — $19.99 a month",
      description: offer,
      path: "/join",
      assetOrigin: originFromMatches(matches),
    });
    // Ad landing page: keep it out of search results.
    return { ...share, meta: [...share.meta, { name: "robots", content: "noindex" }] };
  },
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(settingsQuery),
      context.queryClient.ensureQueryData(productQuery(courseSlug)),
    ]),
  component: Join,
});

function Join() {
  const tags = Route.useSearch();
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const { data: course } = useSuspenseQuery(productQuery(courseSlug));
  const checkoutUrl = taggedCheckoutUrl(settings.monthlyUrl, tags);
  const yearlyCheckoutUrl = taggedCheckoutUrl(annualCheckoutUrl, tags);

  // This page has no theme switch, so `.light` keeps it white whatever was chosen elsewhere.
  return (
    <div className="light min-h-screen bg-background pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-foreground">
      <div className="mx-auto flex max-w-md flex-col items-center px-5 pb-20 pt-10 text-center">
        <Logo size={56} />

        <h1 className="mt-6 text-[2.15rem] font-semibold leading-[1.1] sm:text-5xl">{headline}</h1>

        {course?.product.cover_image_url && (
          <img
            src={course.product.cover_image_url}
            alt="The Price Shift course cover"
            width={600}
            height={600}
            className="mt-7 aspect-square w-full max-w-[18rem] rounded-2xl object-cover shadow-cover"
          />
        )}

        <div className="tile mt-10 w-full rounded-2xl p-7">
          <div className="flex items-baseline justify-center gap-1">
            <span className="font-display text-6xl font-semibold text-gold-display">$19.99</span>
            <span className="text-muted-foreground">/ month</span>
          </div>
          <p className="mt-4 text-base leading-relaxed text-foreground">{offer}</p>
        </div>

        <p className="mt-7 font-display text-2xl font-semibold leading-snug text-gold">
          One $5 raise on 4 cuts pays for your whole month.
        </p>

        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Our promise: if GSWAU doesn't help you in your first 30 days, tell us and we'll refund
          you. One refund per person.
        </p>

        {checkoutUrl ? (
          <a href={checkoutUrl} className="btn-gold mt-8 w-full py-5 text-lg">
            Join for $19.99
          </a>
        ) : (
          <button type="button" className="btn-gold mt-8 w-full py-5 text-lg" disabled>
            Join for $19.99
          </button>
        )}

        <a href={yearlyCheckoutUrl} className="btn-ghost mt-4 w-full py-5 text-lg">
          Join for the year {yearlyPrice}
        </a>
        <p className="mt-3 text-sm text-muted-foreground">That's {yearlyPerMonth} a month.</p>
      </div>
    </div>
  );
}

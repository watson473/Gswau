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

  // The page is navy and gold in both light and dark mode. `.navy-glow` sets background-image and,
  // being unlayered CSS, wins over the `bg-navy-gradient` utility, so the navy comes from a fixed
  // background colour under the glow. Without it light mode showed ivory text on the ivory body.
  return (
    <div className="bg-navy-gradient navy-glow min-h-screen bg-[oklch(0.14_0.048_262)] text-primary-foreground [color-scheme:dark]">
      <div className="mx-auto flex max-w-md flex-col items-center px-5 pb-14 pt-8 text-center">
        <Logo size={44} />

        <h1 className="mt-6 text-[2.15rem] font-semibold leading-[1.1] sm:text-5xl">{headline}</h1>

        {course?.product.cover_image_url && (
          <img
            src={course.product.cover_image_url}
            alt="The Price Shift course cover"
            width={600}
            height={600}
            className="mt-7 aspect-square w-full max-w-[18rem] rounded-lg object-cover shadow-[0_0_0_1px_oklch(0.76_0.13_80/30%),0_0_40px_-12px_oklch(0.76_0.13_80/55%)]"
          />
        )}

        <div className="glow-card mt-8 w-full rounded-lg p-6">
          <div className="flex items-baseline justify-center gap-1">
            <span className="font-display text-6xl font-semibold text-gold">$19.99</span>
            <span className="text-primary-foreground/75">/ month</span>
          </div>
          <p className="mt-4 text-base leading-relaxed text-primary-foreground/90">{offer}</p>
        </div>

        <p className="mt-7 font-display text-2xl font-semibold leading-snug text-gold">
          One $5 raise on 4 cuts pays for your whole month.
        </p>

        <p className="mt-5 text-sm leading-relaxed text-primary-foreground/80">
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
          Join for the year, {yearlyPrice}
        </a>
        <p className="mt-3 text-sm text-primary-foreground/80">That's {yearlyPerMonth} a month.</p>
      </div>
    </div>
  );
}

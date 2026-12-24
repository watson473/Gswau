import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { formatMoney, formatPlanAmount, membershipPrices } from "@/lib/catalog";
import { settingsQuery } from "@/lib/catalog.functions";
import { gumroadLink } from "@/lib/gumroad-store";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/i18n";

// Dedicated yearly Gumroad product (defaults to yearly). Confirmed against Gumroad on 15 Nov 2026.
// Monthly still uses the membership link from Admin > Settings.
export const annualCheckoutUrl = gumroadLink("fhqrks");

// Monthly vs annual membership, annual highlighted. Monthly checkout comes from Admin > Settings.
export function PricingPlans() {
  const { t, locale } = useT();
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const { isMember } = useAuth();
  // Annual first so it leads on phones.
  const plans = [
    {
      id: "annual",
      name: t("pricing.annual"),
      price: formatPlanAmount(membershipPrices.annual, locale),
      per: t("pricing.perYear"),
      note: t("pricing.annualNote", {
        monthly: formatMoney(membershipPrices.annual / 12, locale),
      }),
      url: annualCheckoutUrl,
      featured: true,
    },
    {
      id: "monthly",
      name: t("pricing.monthly"),
      price: formatPlanAmount(membershipPrices.monthly, locale),
      per: t("pricing.perMonth"),
      note: t("pricing.monthlyNote"),
      url: settings.monthlyUrl,
      featured: false,
    },
  ];
  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`lift lift-box relative rounded-2xl p-8 ${
              p.featured ? "bg-card ring-2 ring-gold" : "bg-card"
            }`}
          >
            {p.featured && (
              <div className="eyebrow mb-3 inline-block rounded-full bg-gold-fill px-3 py-1 text-on-gold">
                {t("pricing.annualBadge")}
              </div>
            )}
            <h3 className="text-2xl font-semibold">{p.name}</h3>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-display text-5xl font-semibold">{p.price}</span>
              <span className="text-muted-foreground">{p.per}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{p.note}</p>
            {isMember ? (
              <Link to="/account" className="btn-gold mt-6 w-full">
                {t("pricing.openLibrary")}
              </Link>
            ) : p.url ? (
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold mt-6 w-full"
              >
                {t("pricing.join", { plan: p.name })}
              </a>
            ) : (
              <button type="button" className="btn-gold mt-6 w-full" disabled>
                {t("pricing.comingSoon")}
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">{t("pricing.paidWith")}</p>
    </div>
  );
}

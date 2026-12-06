// The December /join offer page: which platform sent the visitor, and the tagged checkout link.
//
// Each social post links to /join with UTM tags (see `joinLinks`). The page copies those tags onto
// the Gumroad monthly checkout link. Gumroad turns UTM tags on a product link into a UTM link of its
// own (Analytics > Links) and credits purchases within 7 days to it, so each sale shows its platform.

export const joinCampaign = "december_offer";

export const joinPlatforms = ["tiktok", "instagram", "facebook"] as const;

export type JoinTags = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

// Tags are short words only, so nothing odd can be passed through to the checkout link.
const tagValue = /^[a-z0-9_-]{1,40}$/;

function cleanTag(value: unknown) {
  if (typeof value !== "string") return undefined;
  const v = value.trim().toLowerCase();
  return tagValue.test(v) ? v : undefined;
}

/** Reads the UTM tags from the /join address, dropping anything that isn't a short plain word. */
export function parseJoinTags(search: Record<string, unknown>): JoinTags {
  const tags: JoinTags = {};
  const source = cleanTag(search["utm_source"]);
  const medium = cleanTag(search["utm_medium"]);
  const campaign = cleanTag(search["utm_campaign"]);
  if (source) tags.utm_source = source;
  if (medium) tags.utm_medium = medium;
  if (campaign) tags.utm_campaign = campaign;
  return tags;
}

/** The checkout link with the visitor's platform tags added. Without a source, the plain link. */
export function taggedCheckoutUrl(checkoutUrl: string, tags: JoinTags) {
  if (!checkoutUrl || !tags.utm_source) return checkoutUrl;
  let url: URL;
  try {
    url = new URL(checkoutUrl);
  } catch {
    return checkoutUrl;
  }
  url.searchParams.set("utm_source", tags.utm_source);
  url.searchParams.set("utm_medium", tags.utm_medium ?? "social");
  url.searchParams.set("utm_campaign", tags.utm_campaign ?? joinCampaign);
  return url.toString();
}

/** The three links to post, one per platform. */
export function joinLinks(origin: string) {
  return Object.fromEntries(
    joinPlatforms.map((p) => [
      p,
      `${origin}/join?utm_source=${p}&utm_medium=social&utm_campaign=${joinCampaign}`,
    ]),
  ) as Record<(typeof joinPlatforms)[number], string>;
}

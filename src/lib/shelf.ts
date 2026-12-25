// The moving bookshelf on the front page. Each picture is the book's real website cover, cut out of
// its white background, with a soft shadow added under it.
//
// To put a new book on the shelf, add <slug>.webp (794 px tall) and <slug>-sm.webp (580 px tall) to
// src/assets/shelf, then add its slug and width here. A published book without a picture is left
// off the shelf, but it is still counted and still in the library.
const files = import.meta.glob<string>("../assets/shelf/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export const SHELF_IMAGE_HEIGHT = 794;

// Slug and picture width, in shelf order: neighbours were chosen so that similar covers are apart.
const shelfOrder = [
  ["cut-and-go", 538],
  ["the-price-shift", 528],
  ["polished-presence", 536],
  ["from-walk-in-to-locked-in", 527],
  ["its-more-than-just-a-haircut-use-product-selling-principles", 551],
  ["booked-and-busy", 535],
  ["no-english-no-problem", 527],
  ["the-legacy-of-the-chair", 542],
  ["cutting-stress-not-just-hair", 537],
  ["haircuts-without-the-headaches", 515],
  ["inventory-management-for-barbershops-and-salons", 540],
  ["the-people-s-shop", 533],
  ["the-science-of-the-scalp-behind-the-chair", 542],
  ["before-the-cut", 553],
  ["profits-beyond-the-chair", 533],
  ["cut-the-noise", 519],
  ["the-barbers-toolkit", 546],
  ["the-art-of-building-your-clientele-in-the-barber-and-beauty-industry", 545],
  ["rent-the-chair-or-own-the-shop", 547],
  ["beauty-barber-business-bootcamp", 529],
  ["from-posts-to-profits", 534],
  ["crafted-by-the-chair", 561],
  ["cutting-edge-leadership", 525],
] as const;

export type ShelfBook = {
  slug: string;
  title: string;
  width: number;
  large: string;
  small: string;
};

/** The published books that have a shelf picture, in shelf order. */
export function shelfBooks(products: { slug: string; title: string }[]): ShelfBook[] {
  const titles = new Map(products.map((p) => [p.slug, p.title]));
  return shelfOrder.flatMap(([slug, width]) => {
    const title = titles.get(slug);
    const large = files[`../assets/shelf/${slug}.webp`];
    const small = files[`../assets/shelf/${slug}-sm.webp`];
    return title && large && small ? [{ slug, title, width, large, small }] : [];
  });
}

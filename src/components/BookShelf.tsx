import { Link } from "@tanstack/react-router";
import { SHELF_IMAGE_HEIGHT, type ShelfBook } from "@/lib/shelf";
import { useT } from "@/i18n";

// Real books are never all the same height.
const heights = [1, 1.02, 1.01, 0.97, 0.985];

// The front page bookshelf. The row of books is drawn twice, so the slide can loop with no join.
// The second row is only a picture of the first: it is hidden from screen readers and the keyboard.
export function BookShelf({ books, count }: { books: ShelfBook[]; count: number }) {
  const { t } = useT();
  if (books.length === 0) return null;
  const row = (copy: boolean) => (
    <ul data-no-reveal className={copy ? "shelf-copy" : undefined} aria-hidden={copy || undefined}>
      {books.map((b, i) => (
        <li key={b.slug} style={{ "--h": heights[i % heights.length] } as React.CSSProperties}>
          <Link to="/library/$slug" params={{ slug: b.slug }} tabIndex={copy ? -1 : undefined}>
            <picture>
              <source media="(max-width: 640px)" srcSet={b.small} />
              <img
                src={b.large}
                alt={copy ? "" : b.title}
                width={b.width}
                height={SHELF_IMAGE_HEIGHT}
                fetchPriority="low"
                decoding="async"
                draggable={false}
              />
            </picture>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-label={t("home.shelf.label", { count })}
      className="shelf mt-10 sm:mt-14"
      // Tabbing to a book scrolls it into view. Put the row back afterwards.
      onBlur={(e) => {
        e.currentTarget.scrollLeft = 0;
      }}
    >
      <div className="shelf-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}

import { Link } from "@tanstack/react-router";
import type { Post } from "@/lib/catalog.functions";
import { GoldText } from "@/components/GoldText";
import { imageSrc } from "@/lib/display";
import { Slider } from "@/components/Slider";
import { useT } from "@/i18n";

// Homepage "Latest Posts": the three newest posts as large cards, the next four as small ones.
export function LatestPosts({ posts }: { posts: Post[] }) {
  const { t } = useT();
  if (posts.length === 0) return null;
  return (
    <section className="bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <div className="eyebrow text-gold">{t("home.posts.eyebrow")}</div>
        <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">
          <GoldText text={t("home.posts.title")} />
        </h2>

        <div className="mt-10">
          <Slider slideClass="basis-[85%] sm:basis-1/2 lg:basis-1/3" label={t("slider.posts")}>
            {posts.slice(0, 9).map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </Slider>
        </div>

        <div className="mt-12 text-center">
          <Link to="/blog" className="btn-gold">
            {t("home.posts.viewAll")}
          </Link>
        </div>
      </div>
    </section>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="tile group block h-full overflow-hidden rounded-2xl"
    >
      <div className="aspect-[4/3] overflow-hidden bg-secondary">
        {post.cover_image_url && (
          <img
            src={imageSrc(post.cover_image_url, 800)}
            alt={post.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="p-5">
        <h3 className="text-xl font-semibold leading-snug transition group-hover:text-gold">
          {post.title}
        </h3>
      </div>
    </Link>
  );
}

import { useCallback, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { author } from "@/lib/catalog";
import { isNewlyPublished } from "@/lib/new-drop";
import { pageMeta } from "@/lib/share";
import { videosQuery } from "@/lib/youtube.functions";
import {
  youtubeChannelUrl,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
  type YoutubeVideo,
} from "@/lib/videos";
import { NewRibbon } from "@/components/NewRibbon";

export const Route = createFileRoute("/videos/")({
  head: () =>
    pageMeta(
      "Videos",
      `Long lessons from ${author.name} for barbers and hairstylists, on the GSWAU YouTube channel.`,
      "/videos",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(videosQuery),
  component: Videos,
});

function Videos() {
  const { data } = useSuspenseQuery(videosQuery);
  return (
    <div className="min-h-[60vh]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24 sm:py-24">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-sans text-4xl font-bold tracking-tight sm:text-5xl">
              Latest <span className="text-gold">Videos</span>
            </h1>
            <p className="mt-2 max-w-xl text-lg text-muted-foreground">
              Long lessons for barbers and hairstylists, from the chair to the numbers.
            </p>
          </div>
          <a
            href={youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost shrink-0"
          >
            View all videos
          </a>
        </div>
        <VideoList videos={data} />
      </div>
    </div>
  );
}

function VideoList({ videos }: { videos: YoutubeVideo[] }) {
  if (videos.length === 0) {
    return (
      <p className="mt-12 text-sm text-muted-foreground">
        Long lessons will appear here as they are published.
      </p>
    );
  }
  const only = videos[0];
  if (videos.length === 1 && only) {
    return (
      <ul className="mt-12">
        <li className="max-w-4xl">
          <BigCard video={only} featured />
        </li>
      </ul>
    );
  }
  const big = videos.slice(0, Math.min(3, videos.length));
  const small = videos.slice(big.length);
  const columns = big.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";
  return (
    <>
      <ul className={`mt-12 grid grid-cols-1 gap-x-8 gap-y-12 ${columns}`}>
        {big.map((video) => (
          <li key={video.id}>
            <BigCard video={video} />
          </li>
        ))}
      </ul>
      {small.length > 0 && (
        <ul className="mt-14 grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
          {small.map((video) => (
            <li key={video.id}>
              <SmallCard video={video} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function BigCard({ video, featured = false }: { video: YoutubeVideo; featured?: boolean }) {
  return (
    <VideoCard video={video}>
      <h2
        className={`mt-4 font-sans font-bold leading-snug ${
          featured ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
        }`}
      >
        <Title video={video} />
      </h2>
    </VideoCard>
  );
}

function SmallCard({ video }: { video: YoutubeVideo }) {
  return (
    <VideoCard video={video} compact>
      <h2 className="min-w-0 font-sans text-base font-bold leading-snug sm:text-lg">
        <Title video={video} />
      </h2>
    </VideoCard>
  );
}

// Thumbnail is a facade. The iframe is created only after Watch here or the picture is clicked.
function VideoCard({
  video,
  compact = false,
  children,
}: {
  video: YoutubeVideo;
  compact?: boolean;
  children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const embed = youtubeEmbedUrl(video.id);
  const play = () => {
    if (embed) setPlaying(true);
  };
  const media = (
    <div
      className={`relative aspect-video ${compact && !playing ? "w-full sm:w-40 sm:shrink-0" : "w-full"}`}
    >
      {playing && embed ? (
        <iframe
          title={video.title}
          src={embed}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={play}
          className="group absolute inset-0 overflow-hidden rounded-xl"
          aria-label={`Watch here: ${video.title}`}
        >
          <Thumbnail id={video.id} />
          {/* Thumbnails have a square frame drawn into the picture, which rounding cuts at the
              corners. The scale above trims it and this outline follows the curve instead. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl border-2 border-foreground dark:border-border"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-gold-fill text-on-gold shadow-lg transition group-hover:brightness-110">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" aria-hidden="true">
                <path d="M8 5v14l11-7z" fill="currentColor" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
  const actions = (
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" onClick={play} className="btn-gold !px-4 !py-2 text-sm">
        Watch here
      </button>
      <a
        href={youtubeWatchUrl(video.id)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-ghost !px-4 !py-2 text-sm"
      >
        Watch on YouTube
      </a>
    </div>
  );

  if (compact && !playing) {
    return (
      <article className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        {media}
        <div className="min-w-0 flex-1">
          {children}
          {actions}
        </div>
      </article>
    );
  }

  return (
    <article>
      {media}
      {children}
      {actions}
    </article>
  );
}

// Starts with the full-size picture so it stays sharp, and drops to the standard one when YouTube
// has no full-size version. In that case YouTube answers with a 120 pixel gray placeholder.
function Thumbnail({ id }: { id: string }) {
  const [size, setSize] = useState<"max" | "standard">("max");
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth <= 120) setSize("standard");
  }, []);
  return (
    <img
      ref={check}
      src={youtubeThumbnailUrl(id, size)}
      alt=""
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
      onLoad={(event) => check(event.currentTarget)}
      onError={() => setSize("standard")}
      className="h-full w-full scale-[1.02] object-cover"
    />
  );
}

function Title({ video }: { video: YoutubeVideo }) {
  return (
    <span className="flex flex-col items-start gap-2">
      {isNewlyPublished(video.publishedAt) && <NewRibbon />}
      <span className="line-clamp-3">{video.title}</span>
    </span>
  );
}

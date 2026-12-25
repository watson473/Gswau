import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Header } from "../components/SiteChrome";
import { SiteFooter } from "../components/SiteFooter";
import { MotionEffects } from "../components/MotionEffects";
import { AppBackButton, InstallCard, ServiceWorker } from "../components/InstallApp";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider, createTranslator, defaultLocale, textDirection } from "@/i18n";
import { requestOrigin } from "@/lib/site-origin";
import { shareMeta, siteJsonLd } from "@/lib/share";
import { THEME_COLORS, applyTheme, savedTheme, themeBootScript } from "@/lib/theme";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn-gold">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const offline = typeof navigator !== "undefined" && !navigator.onLine;
  useEffect(() => {
    if (!offline) reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, offline]);
  const t = createTranslator(defaultLocale);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {offline ? t("app.offlineTitle") : "This page didn't load"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {offline
            ? t("app.offlineLine")
            : "Something went wrong on our end. You can try refreshing or head back home."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-gold"
          >
            Try again
          </button>
          <a href="/" className="btn-ghost">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => ({ origin: await requestOrigin() }),
  head: ({ loaderData }) => {
    const origin = loaderData?.origin ?? "https://gswau.com";
    // Dimensions and the canonical link live on each page. Keeping them off the root
    // stops a book cover or blog image from inheriting the homepage 1200×630 logo.
    const share = shareMeta({
      title: "GSW Augustin University",
      description: "Business education for barbers and stylists.",
      path: "/",
      assetOrigin: origin,
      dimensions: false,
      canonical: false,
      jsonLd: siteJsonLd(),
    });
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: THEME_COLORS.light },
        { name: "apple-mobile-web-app-title", content: "GSWAU" },
        ...share.meta,
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
        },
        { rel: "icon", href: "/favicon.ico", sizes: "any" },
        { rel: "icon", href: "/favicon-32.png", type: "image/png", sizes: "32x32" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/manifest.webmanifest" },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang={defaultLocale} dir={textDirection(defaultLocale)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ThemeSync() {
  useLayoutEffect(() => {
    applyTheme(savedTheme());
  }, []);
  return null;
}

const barePaths = new Set(["/join", "/join/"]);

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  // Pages fade in after a navigation, never on the very first load.
  const lastPath = useRef(pathname);
  const navigated = useRef(false);
  if (lastPath.current !== pathname) {
    lastPath.current = pathname;
    navigated.current = true;
  }

  // Offer pages for social posts get a bare layout: no header, footer or menus to click away to.
  if (barePaths.has(pathname)) {
    return (
      <QueryClientProvider client={queryClient}>
        <I18nProvider locale={defaultLocale}>
          <ServiceWorker />
          <main className="font-sans">
            <AppBackButton className="light absolute left-[calc(0.5rem+env(safe-area-inset-left))] top-[calc(0.5rem+env(safe-area-inset-top))] z-40" />
            <Outlet />
          </main>
        </I18nProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider locale={defaultLocale}>
        <ThemeSync />
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Header />
        <main className="min-h-[60vh] font-sans">
          <div key={pathname} className={navigated.current ? "page-fade" : undefined}>
            <Outlet />
          </div>
        </main>
        <MotionEffects />
        <SiteFooter />
        <ServiceWorker />
        <InstallCard />
      </I18nProvider>
    </QueryClientProvider>
  );
}

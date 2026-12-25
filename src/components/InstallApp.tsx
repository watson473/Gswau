import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCanGoBack, useRouter, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, Smartphone, X } from "lucide-react";
import { Logo } from "@/components/SiteChrome";
import {
  installCardClosed,
  openInstallPrompt,
  registerServiceWorker,
  rememberInstallCardClosed,
  showsInstallCard,
  useInstallWay,
} from "@/lib/install";
import { useT } from "@/i18n";

export function ServiceWorker() {
  useEffect(() => registerServiceWorker(), []);
  return null;
}

/** Back button for the installed app, which has no browser buttons. Hidden everywhere else. */
export function AppBackButton({ className = "" }: { className?: string }) {
  const { t } = useT();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/") return null;
  return (
    <button
      type="button"
      aria-label={t("app.back")}
      onClick={() => {
        if (canGoBack) router.history.back();
        else void router.navigate({ to: "/" });
      }}
      className={`app-only h-9 w-9 shrink-0 place-items-center rounded-full text-foreground transition hover:text-gold ${className}`}
    >
      <ChevronLeft className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}

function useInstall() {
  const way = useInstallWay();
  const [stepsOpen, setStepsOpen] = useState(false);
  return {
    way,
    start: () => (way === "ios" ? setStepsOpen(true) : void openInstallPrompt()),
    steps: stepsOpen && <IosSteps onClose={() => setStepsOpen(false)} />,
  };
}

/** The small card at the bottom of phone screens. */
export function InstallCard() {
  const { t } = useT();
  const { way, start, steps } = useInstall();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [closed, setClosed] = useState(true);
  useEffect(() => setClosed(installCardClosed()), []);

  const close = () => {
    rememberInstallCardClosed();
    setClosed(true);
  };

  return (
    <>
      {way && !closed && showsInstallCard(pathname) && (
        <aside
          aria-label={t("app.get")}
          className="browser-only fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-cover lg:hidden"
        >
          <Logo size={44} />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{t("app.cardTitle")}</div>
            <p className="text-xs text-muted-foreground">{t("app.cardLine")}</p>
          </div>
          <button
            type="button"
            onClick={start}
            className="btn-gold shrink-0 whitespace-nowrap !px-4 !py-2 text-sm"
          >
            {t("app.get")}
          </button>
          <button
            type="button"
            aria-label={t("app.close")}
            onClick={close}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:text-gold"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </aside>
      )}
      {steps}
    </>
  );
}

/** "Get the app" in the phone menu, so it can still be found after the card is closed. */
export function InstallMenuLink() {
  const { t } = useT();
  const { way, start, steps } = useInstall();
  return (
    <>
      {way && (
        <button
          type="button"
          onClick={start}
          className="browser-only mt-2 flex w-full items-center gap-3 border-t border-border py-3 text-base text-foreground"
        >
          <Smartphone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          {t("app.get")}
        </button>
      )}
      {steps}
    </>
  );
}

function IosSteps({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("app.iosTitle")}
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/25 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-popover p-6 text-popover-foreground shadow-cover">
        <h2 className="text-2xl font-semibold">{t("app.iosTitle")}</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-base marker:font-semibold marker:text-gold">
          <li>{t("app.ios1")}</li>
          <li>{t("app.ios2")}</li>
          <li>{t("app.ios3")}</li>
          <li>{t("app.ios4")}</li>
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">{t("app.iosNote")}</p>
        <button ref={closeButton} type="button" onClick={onClose} className="btn-gold mt-6 w-full">
          {t("app.iosDone")}
        </button>
      </div>
    </div>,
    document.body,
  );
}

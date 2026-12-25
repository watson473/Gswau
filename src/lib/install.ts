import { useSyncExternalStore } from "react";

// Installing the site as an app. Android's browser hands us an install prompt we can open from a
// button. iPhone has no such prompt, so visitors there get the steps instead.

type InstallPromptEvent = Event & {
  prompt: () => Promise<unknown>;
};

export type InstallWay = "prompt" | "ios" | null;

const CLOSED_KEY = "gswau_app_card_closed";

export function isIos(nav: { userAgent: string; maxTouchPoints?: number }) {
  if (/iPhone|iPad|iPod/.test(nav.userAgent)) return true;
  // iPads say they are Macs; Macs have no touch screen.
  return /Macintosh/.test(nav.userAgent) && (nav.maxTouchPoints ?? 0) > 1;
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

const trimPath = (path: string) => path.replace(/\/+$/, "") || "/";

// The card stays away from pages where someone is signing in, learning or about to pay.
const quietPages = [
  "/join",
  "/pricing",
  "/auth",
  "/mfa",
  "/reset-password",
  "/account",
  "/admin",
  "/learn",
  "/free-price-course",
];

export function showsInstallCard(pathname: string) {
  const path = trimPath(pathname);
  return !quietPages.some((page) => path === page || path.startsWith(`${page}/`));
}

let promptEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

// Listens from the moment this file loads: the browser may offer the prompt before React is ready.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    notify();
  });
}

function currentWay(): InstallWay {
  if (isStandalone()) return null;
  if (promptEvent) return "prompt";
  return isIos(navigator) ? "ios" : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** How this visitor can install the app, or null when they can't or already have. */
export function useInstallWay(): InstallWay {
  return useSyncExternalStore(subscribe, currentWay, () => null);
}

export async function openInstallPrompt() {
  const event = promptEvent;
  if (!event) return;
  // The browser lets each prompt be used once, whatever the visitor answers.
  promptEvent = null;
  notify();
  await event.prompt();
}

export function installCardClosed() {
  try {
    return localStorage.getItem(CLOSED_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberInstallCardClosed() {
  try {
    localStorage.setItem(CLOSED_KEY, "1");
  } catch {
    // The card still closes for this visit.
  }
}

export function registerServiceWorker() {
  // Not while developing, and not inside another site's frame (such as an editor preview).
  if (!import.meta.env.PROD || !("serviceWorker" in navigator) || window.top !== window) return;
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
    // The site works the same without it.
  });
}

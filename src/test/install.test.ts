import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isIos, showsInstallCard } from "@/lib/install";

const read = (path: string) => readFileSync(path);

function pngSize(path: string) {
  const png = read(path);
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

describe("app manifest", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest").toString());

  it("opens GSWAU full screen at the homepage", () => {
    expect(manifest).toMatchObject({ name: "GSWAU", start_url: "/", display: "standalone" });
  });

  it("lists icons that exist at the size it says", () => {
    for (const icon of manifest.icons) expect(pngSize(`public${icon.src}`)).toBe(icon.sizes);
    expect(manifest.icons.some((i: { purpose: string }) => i.purpose === "maskable")).toBe(true);
    expect(pngSize("public/apple-touch-icon.png")).toBe("180x180");
  });
});

type Handler = (event: Record<string, unknown>) => void;

// Runs a worker file against small stand-ins for the browser's cache and network.
function runWorker(path: string, { online = true, stored = [] as string[] } = {}) {
  const handlers: Record<string, Handler> = {};
  const saved = new Map(stored.map((name) => [name, [] as string[]]));
  const calls = { unregistered: false, fetched: [] as unknown[] };
  const self = {
    addEventListener: (name: string, fn: Handler) => (handlers[name] = fn),
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
    registration: { unregister: async () => (calls.unregistered = true) },
  };
  const caches = {
    open: async (name: string) => ({
      add: async (request: { url: string }) => {
        saved.set(name, [...(saved.get(name) ?? []), request.url]);
      },
    }),
    keys: async () => [...saved.keys()],
    delete: async (name: string) => saved.delete(name),
    match: async (url: string) => `stored ${url}`,
  };
  const fetch = async (request: unknown) => {
    calls.fetched.push(request);
    if (!online) throw new TypeError("offline");
    return "network";
  };
  class Request {
    constructor(public url: string) {}
  }
  new Function("self", "caches", "fetch", "Request", read(path).toString())(
    self,
    caches,
    fetch,
    Request,
  );
  const fire = async (name: string, event: Record<string, unknown> = {}) => {
    let result: unknown;
    const keep = (value: unknown) => (result = value);
    handlers[name]!({ ...event, waitUntil: keep, respondWith: keep });
    return result === undefined ? undefined : await result;
  };
  return { fire, saved, calls };
}

describe("service worker", () => {
  const page = { mode: "navigate", method: "GET", url: "https://www.gswau.com/account" };

  it("has a version that matches the offline page, so a changed page replaces the stored one", () => {
    const hash = createHash("sha256").update(read("public/offline.html")).digest("hex");
    expect(read("public/sw.js").toString()).toContain(`const VERSION = "${hash.slice(0, 12)}";`);
  });

  it("stores only the offline page and clears older versions", async () => {
    const worker = runWorker("public/sw.js", { stored: ["gswau-old", "someone-else"] });
    await worker.fire("install");
    await worker.fire("activate");
    expect([...worker.saved.values()].flat()).toEqual(["/offline.html"]);
    expect(worker.saved.has("gswau-old")).toBe(false);
    expect(worker.saved.has("someone-else")).toBe(true);
  });

  it("takes pages from the network and stores none of them", async () => {
    const worker = runWorker("public/sw.js");
    expect(await worker.fire("fetch", { request: page })).toBe("network");
    expect(worker.saved.size).toBe(0);
  });

  it("shows the offline page when there is no connection", async () => {
    const worker = runWorker("public/sw.js", { online: false });
    expect(await worker.fire("fetch", { request: page })).toBe("stored /offline.html");
  });

  it("leaves data, audio, video and form posts alone", async () => {
    const worker = runWorker("public/sw.js");
    for (const request of [
      { ...page, mode: "cors" },
      { ...page, mode: "no-cors" },
      { ...page, mode: "same-origin" },
      { ...page, method: "POST" },
    ])
      expect(await worker.fire("fetch", { request })).toBeUndefined();
    expect(worker.calls.fetched).toEqual([]);
  });

  it("has a replacement that deletes the stored page and removes itself", async () => {
    const worker = runWorker("docs/app/sw-remove.js", { stored: ["gswau-old", "someone-else"] });
    await worker.fire("activate");
    expect([...worker.saved.keys()]).toEqual(["someone-else"]);
    expect(worker.calls.unregistered).toBe(true);
  });
});

describe("Get the app card", () => {
  it("knows iPhones and iPads from Macs and Android", () => {
    const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15";
    expect(isIos({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)" })).toBe(
      true,
    );
    expect(isIos({ userAgent: mac, maxTouchPoints: 5 })).toBe(true);
    expect(isIos({ userAgent: mac, maxTouchPoints: 0 })).toBe(false);
    expect(isIos({ userAgent: "Mozilla/5.0 (Linux; Android 16) Chrome/140" })).toBe(false);
  });

  it("stays off the join, sign-in, course and payment pages", () => {
    for (const path of ["/join", "/join/", "/auth", "/mfa", "/learn/a-course", "/pricing"])
      expect(showsInstallCard(path)).toBe(false);
    for (const path of ["/", "/library", "/library/a-book", "/calculator"])
      expect(showsInstallCard(path)).toBe(true);
  });
});

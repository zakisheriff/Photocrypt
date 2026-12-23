/* Keeps Photocrypt working without internet. It only saves the website's own pages and files, never photos or passwords. */

// Each release registers this file with a new version, which gets its own cache.
const CACHE = `photocrypt-${new URL(location.href).searchParams.get("v")}`;
const PAGES = ["/", "/unlock", "/how-it-works", "/blog"];

self.addEventListener("install", (event) => event.waitUntil(savePages()));

self.addEventListener("activate", (event) => event.waitUntil(start()));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (request.mode === "navigate") event.respondWith(openPage(request, url.pathname));
  else if (isFile(url.pathname)) event.respondWith(openFile(request));
});

/** Files whose contents only change with a new release. */
function isFile(path) {
  return path.startsWith("/_next/static/") || /^\/[^/]+\.(png|svg)$/.test(path) || path.startsWith("/icons/");
}

async function savePages() {
  const cache = await caches.open(CACHE);
  const files = new Set(["/logo.png", "/logo-small.png", "/bits.svg"]);
  for (const page of PAGES) {
    const response = await fetch(page, { cache: "reload" });
    if (!response.ok) throw new Error(`Could not save ${page}`);
    const html = await response.clone().text();
    for (const [file] of html.matchAll(/\/_next\/static\/[^"'\\\s)]+/g)) files.add(file);
    await cache.put(page, response);
  }
  await cache.addAll([...files]);
}

async function start() {
  for (const name of await caches.keys()) {
    if (name.startsWith("photocrypt-") && name !== CACHE) await caches.delete(name);
  }
  await self.clients.claim();
}

/** The newest page when online, or the saved one when offline. */
async function openPage(request, path) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache.put(path, response.clone());
    return response;
  } catch {
    return (await cache.match(path)) ?? Response.redirect("/");
  }
}

async function openFile(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

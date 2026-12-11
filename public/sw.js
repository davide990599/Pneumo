const VERSION = "pneumo-v1.9.0";
const ROOT = new URL("./", self.location).href;
const SHELL = [ROOT, ROOT + "index.html", ROOT + "manifest.webmanifest", ROOT + "extra.js", ROOT + "polmonite.js", ROOT + "calc.js", ROOT + "libreria.js", ROOT + "donotcrush.js", ROOT + "dnc.js", ROOT + "osas.js", ROOT + "extra.css", ROOT + "icon.svg", ROOT + "icon-192.png", ROOT + "icon-512.png", ROOT + "icon-maskable-512.png", ROOT + "apple-touch-icon.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(handle(req));
});
async function handle(req) {
  const cache = await caches.open(VERSION);
  if (req.mode === "navigate") {
    try { const fresh = await fetch(req); cache.put(ROOT + "index.html", fresh.clone()); return fresh; }
    catch { const hit = await cache.match(ROOT + "index.html"); return hit || Response.error(); }
  }
  const hit = await cache.match(req);
  if (hit) return hit;
  try { const fresh = await fetch(req); if (fresh.ok) cache.put(req, fresh.clone()); return fresh; }
  catch { return Response.error(); }
}

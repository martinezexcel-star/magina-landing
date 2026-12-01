"use strict";
const path = new URL(self.registration.scope).pathname;
const cacheName = "dreamlab-personal-planner-folder-v1";
const assets = [path,path + "dreamlab-personal-planner.webmanifest",
  path + "dreamlab-personal-planner-icon-192.svg",path + "dreamlab-personal-planner-icon-512.svg"];
self.addEventListener("install",event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets.map(url => new Request(url,{cache:"reload"})))));
});
self.addEventListener("activate",event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    key.startsWith("dreamlab-personal-planner-folder-v") && key !== cacheName).map(key => caches.delete(key)))));
});
self.addEventListener("fetch",event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const page = event.request.mode === "navigate" && [path,path + "index.html"].includes(url.pathname);
  if (!page && !assets.slice(1).includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const key = page ? path : url.pathname;
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(key,response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(key);
      if (saved) return saved;
      throw error;
    }
  })());
});

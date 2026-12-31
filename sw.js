/* Global Visa service worker: keeps the app working offline. Change VERSION on every update. */
var VERSION = "visaguide-306";
var FILES = ["./", "./index.html", "./intake.html", "./status.html", "./buy.html", "./pricing.html", "./practice.html", "./try.html", "./feedback.html", "./faq.html", "./poll.html", "./quiz.html", "./live.js", "./chat.js", "./fit.js", "./store.js", "./daily.js", "./travel.js", "./trip.js","./tmc.js", "./dir.js", "./directory.html", "./offercheck.html", "./vendor/jszip.min.js", "./vendor/pdf-lib.min.js", "./travel.html", "./news.html", "./book.html", "./reviews.html", "./partners.html", "./refer.html","./talk.html", "./privacy.html", "./fonts/bricolage-700.woff", "./fonts/instrument-400.woff", "./fonts/instrument-700.woff", "./agency.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./training-en.pdf", "./training-fr.pdf"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
var PUSHURL = "https://visa-push.goldengatesbuea.workers.dev";
function pushId(ep) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(ep)).then(function (h) { return Array.from(new Uint8Array(h)).map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").slice(0, 40); }); }
/* a push is empty: ask the reminder service for the short text, then show it */
self.addEventListener("push", function (e) {
  e.waitUntil(self.registration.pushManager.getSubscription().then(function (sub) {
    if (!sub) return null;
    return pushId(sub.endpoint).then(function (id) { return fetch(PUSHURL + "/pull?e=" + id).then(function (r) { return r.json(); }); });
  }).catch(function () { return null; }).then(function (j) {
    var body = j && j.b ? j.b : "You have a reminder. Open Global Visa. / Vous avez un rappel. Ouvrez Global Visa.";
    var kind = j && j.k === "c" ? "c" : j && j.k === "g" ? "g" : j && j.k === "p" ? "p" : j && j.k === "m" ? "m" : "", mside = j && j.s === "c" ? "c" : j && j.s === "p" ? "p" : j && j.s === "t" ? "t" : "a";
    return self.registration.showNotification(kind === "m" ? "Global Visa - message" : kind === "p" ? "Partner application" : kind === "c" ? "Visa appointment" : kind === "g" ? String(j.a || "News from your agency").slice(0, 40) : "Global Visa", { data: { k: kind, s: mside }, body: body, icon: "./icon-192.png", badge: "./icon-192.png", tag: "vg-" + Date.now(), vibrate: [300, 150, 300, 150, 300], requireInteraction: true, silent: false });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var kd = e.notification.data && e.notification.data.k, pg = kd === "c" || (kd === "m" && e.notification.data.s === "c") ? "status.html" : kd === "m" && e.notification.data.s === "p" ? "refer.html" : kd === "m" && e.notification.data.s === "t" ? "talk.html" : kd === "g" ? "agency.html" : "";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i] && (!pg || cs[i].url.indexOf(pg) >= 0)) return cs[i].focus(); }
    return self.clients.openWindow(pg ? "./" + pg : "./");
  }));
});
var FONTS = "vg-fonts";
function isFont(u) { return /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u); }
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION && k !== FONTS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = r.url;
  if (isFont(u)) {
    e.respondWith(caches.open(FONTS).then(function (c) {
      return c.match(r).then(function (hit) {
        var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === "opaque")) c.put(r, res.clone()); return res; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if (u.indexOf(self.location.origin) !== 0) return;
  /* same-origin: try the network first so updates arrive, fall back to the saved copy when offline */
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(r).then(function (hit) { return hit || (r.mode === "navigate" ? caches.match("./index.html") : undefined); });
  }));
});

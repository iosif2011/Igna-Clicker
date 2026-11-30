const CACHE_NAME = "igna-clicker-shell-v4";
const APP_SHELL = [
  "./", "./index.html", "./style.css", "./game.js", "./pwa.js", "./manifest.webmanifest",
  "./GAME-GUIDE.html", "./assets/background/game.png",
  "./assets/characters/ignacow.png", "./assets/characters/kourtesidou.png", "./assets/characters/lernea-igna.png", "./assets/characters/pavlidis.png",
  "./assets/clicker/tsoureki.png",
  "./assets/app-icon-192.png", "./assets/app-icon-512.png",
  "./assets/sounds/galifexy.mp3", "./assets/sounds/igna-funk.mp3", "./assets/sounds/igna-night.mp3", "./assets/sounds/pop-button.mp3", "./assets/sounds/success-achievement.mp3",
  "./assets/ui/fonts/Pusab.woff", "./assets/ui/kenney-adventure/button_brown.png", "./assets/ui/kenney-adventure/panel_brown_dark.png", "./assets/ui/kenney-adventure/panel_brown_dark_corners_a.png",
  "./assets/wiki/Bucketmilk.png", "./assets/wiki/Fermour_t.png", "./assets/wiki/Igna_funkrfiyktguijuhiy7yurfiui.png", "./assets/wiki/Igna_tis_nixtiascgvxvbgfhtrrtthbgfgfgfgfgfg.png",
  "./assets/wiki/Lerneaigna.png", "./assets/wiki/Mousia.png", "./assets/wiki/New_Projectdsda.png", "./assets/wiki/Pavlidis.png", "./assets/wiki/Toureki_armor.png", "./assets/wiki/Tsoureki_block.png", "./assets/wiki/Tsoureki_t.png",
  "./assets/wiki/Wither_tsourekgcxgbdfhuiop9afjusmdas,.png", "./assets/wiki/Wither_xisiadasfasfvsdvcsxvxcvcxvxcvzxfc.png", "./assets/wiki/ignas-sword.png",
  "./assets/wiki/Ignacowtex.png", "./assets/wiki/Kourtesidou.png", "./assets/wiki/Tsoureki_t.png"
];
const NETWORK_FIRST = new Set(["./", "./index.html", "./style.css", "./game.js", "./pwa.js", "./manifest.webmanifest"]);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("igna-clicker-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const appFile = new URL(request.url).pathname === new URL(self.registration.scope).pathname
      ? "./"
      : `./${new URL(request.url).pathname.slice(new URL(self.registration.scope).pathname.length)}`;
    const networkFirst = NETWORK_FIRST.has(appFile);
    if (!networkFirst) {
      const cached = await cache.match(request);
      if (cached) return cached;
    }
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      return await cache.match(request) || (request.mode === "navigate" ? cache.match("./index.html") : Response.error());
    }
  })());
});

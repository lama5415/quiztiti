/* QuizTiti — service worker : rend l'application installable et utilisable
   hors-ligne. Les chemins sont relatifs pour fonctionner aussi bien à la
   racine qu'en sous-dossier (ex. : https://user.github.io/quiztiti/).
   C'est aussi lui qui affiche les rappels de Titi quand l'appli est fermée. */

importScripts("js/themes.js?v=31", "js/rappels.js?v=31");

var CACHE = "quiztiti-v31";
var STATE_CACHE = "quiztiti-etat"; // état des joueurs, déposé par l'appli (voir saveReminderState)

// Coquille de l'application, mise en cache dès l'installation. À chaque version, changer
// CACHE et les « ?v= » ici et dans index.html : sans ça, la première ouverture après une
// mise à jour mélange la nouvelle page et les anciens scripts.
var SHELL = [
  "./",
  "./index.html",
  "./css/style.css?v=31",
  "./css/fonts/bricolage-grotesque.woff2",
  "./css/fonts/bricolage-grotesque-vietnamien.woff2",
  "./js/mascottes.js?v=31",
  "./js/parcours.js?v=31",
  "./js/lettres.js?v=31",
  "./js/themes.js?v=31",
  "./js/saisie.js?v=31",
  "./js/app.js?v=31",
  "./js/vendor/peerjs.min.js",
  "./explications/sixieme.json",
  "./explications/cinquieme.json",
  "./explications/quatrieme.json",
  "./explications/brevet.json",
  "./explications/informatique.json",
  "./explications/philo.json",
  "./explications/biais.json",
  "./explications/vietnamien.json",
  "./explications/tennis.json",
  "./explications/foot.json",
  "./explications/vin.json",
  "./manifest.webmanifest",
  "./img/icon.svg",
  "./img/icon-192.png",
  "./img/chouquette-192.png",
  "./img/badge-96.png",
  "./img/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // add() individuel + catch : un asset manquant ne fait pas échouer l'install.
      return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE && k !== STATE_CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // on ne touche pas aux ressources externes

  // Navigation : on tente le réseau, sinon la page en cache (mode hors-ligne).
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(function () { return caches.match("./index.html"); }));
    return;
  }

  // Paquets d'exemple : réseau d'abord (pour rester à jour), cache en secours.
  if (url.pathname.indexOf("/exemples/") !== -1) {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  // Reste (coquille, icônes) : cache d'abord, réseau en secours.
  e.respondWith(
    caches.match(req).then(function (r) { return r || fetch(req); })
  );
});

/* ---------------- Rappels ---------------- */

// Un réveil arrive du service de rappels, sans contenu. Il faut toujours afficher
// quelque chose : sinon, l'iPhone finit par retirer l'autorisation.
self.addEventListener("push", function (e) {
  e.waitUntil(
    caches.open(STATE_CACHE)
      .then(function (c) { return c.match("./etat.json"); })
      .then(function (r) { return r ? r.json() : []; })
      .catch(function () { return []; })
      .then(function (players) {
        var m = self.reminderMessage(players, new Date());
        return self.registration.showNotification(m.title, {
          body: m.body,
          icon: m.who === "titi" ? "img/icon-192.png" : "img/chouquette-192.png",
          badge: "img/badge-96.png",
          tag: "titi",
          renotify: true,
          lang: "fr"
        });
      })
  );
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then(function (list) {
      return list.length ? list[0].focus() : self.clients.openWindow("./");
    })
  );
});

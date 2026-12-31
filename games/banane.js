/* La Banane chaude : une catégorie, un tic-tac, et une explosion à un moment que
   personne ne connaît. On joue avec une vraie banane, le téléphone posé au milieu. */

(function () {
  "use strict";

  var G = window.Jeux, C = window.Contenu, A = G.actions;
  var MIN = 15, MAX = 60; // durée d'une manche, en secondes
  var PEELS = 3;          // peaux de banane avant un gage
  var s = null;           // { category, timer, peels: { prénom: n } }

  G.routes.banane = function () {
    s = { category: "", timer: null, peels: {} };
    G.cleanup = function () { clearTimeout(s.timer); s = null; };
    setup();
  };

  function setup() {
    G.show("banane", '<div class="hero"><span class="banana" aria-hidden="true">🍌</span><h1>La Banane chaude</h1></div>' +
      '<ol class="rules"><li>Mettez-vous en cercle, avec une vraie banane. Posez le téléphone au milieu, son à fond.</li>' +
      '<li>Dites un mot de la catégorie et passez la banane. Pas de mot déjà dit.</li>' +
      '<li>Quand ça explose, celui qui tient la banane a perdu.</li></ol>' +
      '<section class="panel"><h2>Catégories</h2>' +
      G.choiceHtml("bananaLevel", [["facile", "Faciles, dès 5 ans"], ["corse", "Pour les grands aussi"]], level()) + '</section>' +
      G.playersHtml("Facultatif. Avec les prénoms, on compte les peaux de banane : à la troisième, un gage.") +
      '<div class="actions"><button class="btn big" data-do="bananaCard">C\'est parti</button></div>');
    G.onPlayers = null;
  }

  function level() { return G.load("niveau", "facile"); }

  A.bananaLevel = function (value, el) {
    G.save("niveau", value);
    G.pressChoice(el);
  };

  A.bananaCard = function () {
    var pool = C.categories.facile.concat(level() === "corse" ? C.categories.corse : []);
    s.category = G.draw("banane", pool, 1, String)[0];
    G.keepAwake(true);
    G.show("banane", '<div class="stage"><p class="over">Citez…</p><h1 class="category">' + G.esc(s.category) + '</h1></div>' +
      '<div class="actions"><button class="btn big" data-do="bananaGo" data-focus>Allumer la banane</button>' +
      '<button class="btn ghost" data-do="bananaCard">Une autre catégorie</button></div>', peelsTotal());
  };

  A.bananaGo = function () {
    clearTimeout(s.timer);
    G.show("banane", '<div class="stage"><p class="over">Citez…</p><h1 class="category">' + G.esc(s.category) + '</h1>' +
      '<span class="banana hot" aria-hidden="true">🍌</span></div>' +
      '<div class="actions"><button class="btn ghost" data-do="bananaCard">Arrêter cette manche</button></div>');
    // Le tic-tac accélère selon le temps passé, jamais selon le temps qui reste :
    // il met la pression sans trahir le moment de l'explosion.
    var start = Date.now(), end = start + (MIN + Math.random() * (MAX - MIN)) * 1000, high = false;
    (function tick() {
      var now = Date.now();
      if (now >= end) { explode(); return; }
      high = !high;
      G.sound.tick(high);
      s.timer = setTimeout(tick, Math.min(Math.max(850 - (now - start) / 1000 * 11, 200), end - now));
    })();
  };

  function explode() {
    G.sound.boom();
    if (navigator.vibrate) navigator.vibrate([400, 80, 400]);
    var list = G.players();
    G.show("banane", '<div class="stage boom"><span class="splat" aria-hidden="true">💥</span><h1>Splatch !</h1>' +
      '<p class="lead">' + (list.length ? "Qui tenait la banane ?" : "Celui qui tient la banane a perdu.") + '</p></div>' +
      (list.length ? '<div class="names">' + list.map(function (n, i) {
        return '<button data-do="bananaPeel" data-arg="' + i + '">' + G.esc(n) + peels(n) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="actions"><button class="btn ' + (list.length ? "ghost" : "big") + '" data-do="bananaCard">Manche suivante</button>' +
      (list.length ? "" : '<button class="btn ghost" data-do="bananaForfeit">Donner un gage</button>') + '</div>');
  }

  function peels(name) {
    var n = s.peels["$" + name] || 0;
    return n ? ' <small aria-label="' + G.plural(n, "peau") + '">' + new Array(n + 1).join("🍌") + '</small>' : "";
  }

  function peelsTotal() {
    var names = G.players().filter(function (n) { return s.peels["$" + n]; });
    return names.length ? names.map(function (n) { return G.esc(n) + peels(n); }).slice(0, 3).join(" · ") : "";
  }

  A.bananaPeel = function (i) {
    var name = G.players()[Number(i)], key = "$" + name;
    s.peels[key] = (s.peels[key] || 0) + 1;
    if (s.peels[key] >= PEELS) {
      s.peels[key] = 0;
      forfeit(name);
    } else {
      G.toast("Une peau de banane pour " + name + ".");
      A.bananaCard();
    }
  };

  A.bananaForfeit = function () { forfeit(""); };

  function forfeit(name) {
    G.sound.lose();
    G.show("banane", '<div class="stage"><p class="over">' + (name ? "Troisième peau pour " + G.esc(name) + ". Un gage !" : "Un gage !") + '</p>' +
      '<h1 class="category">' + G.esc(G.draw("gages", C.gages, 1, String)[0]) + '</h1></div>' +
      '<div class="actions"><button class="btn big" data-do="bananaCard" data-focus>Manche suivante</button>' +
      '<button class="btn ghost" data-do="bananaOther" data-arg="' + G.esc(name) + '">Un autre gage</button></div>');
  }
  A.bananaOther = function (name) { forfeit(name); };
})();

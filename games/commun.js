/* Jeux de soirée — ce que les jeux partagent : affichage, navigation, sons,
   liste des joueurs et tirage sans répétition.
   Un bouton porte data-do="nom" (et data-arg) ; le jeu range la fonction dans Jeux.actions. */

(function () {
  "use strict";

  var app = document.getElementById("app");
  var G = window.Jeux = { actions: {}, routes: {} };

  /* ---------------- Outils ---------------- */

  G.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  G.shuffle = function (list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  };

  G.plural = function (n, word) { return n + " " + word + (n > 1 ? "s" : ""); };

  G.load = function (key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem("quiztiti.jeux." + key));
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  };

  G.save = function (key, value) {
    try { localStorage.setItem("quiztiti.jeux." + key, JSON.stringify(value)); } catch (e) { /* tant pis */ }
  };

  // Tire n éléments au hasard, d'abord parmi ceux qu'on n'a pas encore vus sur cet appareil.
  G.draw = function (key, list, n, idOf) {
    var seen = G.load("vus." + key, []);
    if (!Array.isArray(seen)) seen = [];
    var out = G.shuffle(list.filter(function (x) { return seen.indexOf(idOf(x)) === -1; })).slice(0, n);
    if (out.length < n) { // tout est passé : on recommence avec les plus anciens
      var rest = list.filter(function (x) { return out.indexOf(x) === -1; });
      seen = seen.filter(function (id) { return !list.some(function (x) { return idOf(x) === id; }); });
      out = out.concat(G.shuffle(rest).slice(0, n - out.length));
    }
    G.save("vus." + key, seen.concat(out.map(idOf)));
    return out;
  };

  var toastTimer = null;
  G.toast = function (text) {
    var el = document.getElementById("toast");
    el.textContent = text;
    el.className = "on";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = ""; }, 3500);
  };

  G.loadScript = function (src, isReady, done) {
    if (isReady()) { done(true); return; }
    var el = document.createElement("script");
    el.src = src;
    el.onload = function () { done(isReady()); };
    el.onerror = function () { el.remove(); done(false); };
    document.head.appendChild(el);
  };

  /* ---------------- Affichage ---------------- */

  // game : "banane", "mime", "infiltre", "bluff" ou rien (accueil). side : texte à droite du bandeau.
  var shownAt = -1000;
  G.show = function (game, html, side) {
    shownAt = performance.now();
    document.body.setAttribute("data-game", game || "");
    app.innerHTML = (game
      ? '<header class="bar"><button class="back" data-do="home">‹ Les jeux</button><span class="side">' + (side || "") + '</span></header>'
      : "") + html;
    window.scrollTo(0, 0);
    (app.querySelector("[data-focus]") || app).focus({ preventScroll: true });
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-do]");
    if (!el || el.disabled || el.tagName === "FORM") return;
    // Un double appui ne doit pas valider aussi l'écran suivant (et montrer le mot du voisin).
    if (performance.now() - shownAt < 400) return;
    G.sound.wake(); // les téléphones n'autorisent le son qu'après un appui
    G.actions[el.getAttribute("data-do")](el.getAttribute("data-arg"), el);
  });

  document.addEventListener("submit", function (e) {
    var name = e.target.getAttribute("data-do");
    if (!name) return;
    e.preventDefault();
    G.actions[name](e.target.getAttribute("data-arg"), e.target);
  });

  /* ---------------- Navigation ----------------
     L'adresse suit le jeu (#banane, #bluff=CODE) : le bouton « retour » du téléphone
     ramène à l'accueil au lieu de quitter le site. */

  var current = null;
  G.live = false;    // vrai : on demande confirmation avant de quitter
  G.cleanup = null;  // ce que le jeu en cours doit arrêter en partant

  function leave() {
    if (G.cleanup) G.cleanup();
    G.cleanup = null;
    G.live = false;
    G.keepAwake(false);
  }

  function route() {
    var hash = location.hash.replace(/^#/, "");
    if (hash === current) return;
    if (G.live && !confirm("Quitter la partie en cours ?")) {
      history.pushState(null, "", "#" + current);
      return;
    }
    leave();
    current = hash;
    var name = hash.split("=")[0];
    if (G.routes[name]) G.routes[name](hash.split("=")[1] || "");
    else home();
  }

  // Change l'adresse sans relancer le jeu.
  G.setHash = function (hash) {
    current = hash;
    history.replaceState(null, "", "#" + hash);
  };

  G.actions.home = function () { location.hash = ""; };
  G.actions.open = function (name) { location.hash = name; };
  G.start = function () {
    window.addEventListener("hashchange", route);
    window.addEventListener("beforeunload", function (e) { if (G.live) e.preventDefault(); });
    route();
  };

  function tile(name, title, text, who, meta) {
    return '<button class="tile ' + name + '" data-do="open" data-arg="' + name + '">' + who +
      '<span class="tile-text"><strong>' + title + '</strong><span>' + text + '</span><small>' + meta + '</small></span></button>';
  }

  function home() {
    G.show("", '<div class="home"><h1>Soirée jeux<br>chez Titi</h1><div class="tiles">' +
      tile("banane", "La Banane chaude", "Dites un mot, passez la banane. Vite, elle va exploser.", '<span class="tile-art banana-art">🍌</span>', "Dès 5 ans · un seul téléphone") +
      tile("mime", "Mime Titi", "Les mêmes mots trois fois : en parlant, en un mot, puis en mimant.", '<span class="tile-art">' + window.drawMascot("titi", "proud", "beret") + '</span>', "Dès 5 ans · deux équipes, un seul téléphone") +
      tile("bluff", "Le Bluff de Titi", "Inventez une fausse réponse et piégez les autres.", '<span class="tile-art">' + window.drawMascot("titi", "proud", "hautdeforme") + '</span>', "En équipes · plusieurs téléphones, ou un seul") +
      tile("infiltre", "Le Ouistiti infiltré", "Tout le monde connaît le mot secret. Sauf un.", '<span class="tile-art">' + window.drawMascot("titi", "sulky", "gavroche") + '</span>', "Dès 8 ans, ou en duo · un seul téléphone") +
      '</div><button class="btn ghost" data-do="open" data-arg="rejoindre">Rejoindre un Bluff avec un code</button></div>');
  }

  /* ---------------- Écran allumé ---------------- */

  var wantAwake = false, lock = null;
  function askLock() {
    if (!wantAwake || lock || !navigator.wakeLock || document.hidden) return;
    navigator.wakeLock.request("screen").then(function (l) {
      if (!wantAwake || lock) { l.release(); return; }
      lock = l;
      l.addEventListener("release", function () { lock = null; });
    }).catch(function () { /* économie d'énergie : tant pis */ });
  }
  G.keepAwake = function (on) {
    wantAwake = on;
    if (on) askLock();
    else if (lock) { lock.release(); lock = null; }
  };
  document.addEventListener("visibilitychange", askLock);

  /* ---------------- Sons (fabriqués sur place, aucun fichier) ---------------- */

  var ctx = null;
  function note(freq, to, length, type, volume, delay) {
    if (!ctx || ctx.state !== "running") return;
    var t = ctx.currentTime + (delay || 0), osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(.001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length);
  }

  G.sound = {
    wake: function () {
      try {
        // Sur iPhone, permet au son de passer même quand le bouton « silencieux » est actif.
        if (navigator.audioSession) navigator.audioSession.type = "playback";
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state !== "running") ctx.resume();
      } catch (e) { /* pas de son sur cet appareil */ }
    },
    tick: function (high) { note(high ? 1500 : 1050, high ? 1300 : 900, .07, "square", .35); },
    boom: function () {
      if (!ctx || ctx.state !== "running") return;
      var t = ctx.currentTime, n = Math.floor(ctx.sampleRate * 1.3);
      var buffer = ctx.createBuffer(1, n, ctx.sampleRate), data = buffer.getChannelData(0);
      for (var i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
      var src = ctx.createBufferSource(), low = ctx.createBiquadFilter(), gain = ctx.createGain();
      src.buffer = buffer;
      low.type = "lowpass";
      low.frequency.setValueAtTime(3500, t);
      low.frequency.exponentialRampToValueAtTime(120, t + 1.2);
      gain.gain.value = 1;
      src.connect(low).connect(gain).connect(ctx.destination);
      src.start(t);
      note(190, 32, .9, "sine", .9);
    },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { note(f, f, .22, "triangle", .35, i * .12); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { note(f, f * .94, .3, "triangle", .35, i * .2); }); }
  };

  /* ---------------- Liste des joueurs (Banane, Mime et Infiltré) ---------------- */

  G.players = function () {
    var list = G.load("joueurs", []);
    return Array.isArray(list) ? list.filter(function (n) { return typeof n === "string" && n; }) : [];
  };

  G.playersHtml = function (hint) {
    return '<section class="panel" id="players">' + playersInner(hint) + '</section>';
  };

  function playersInner(hint) {
    var list = G.players();
    return '<h2>Joueurs' + (list.length ? ' (' + list.length + ')' : '') + '</h2><p class="hint">' + hint + '</p>' +
      '<form class="line" data-do="addPlayers"><input id="player-name" type="text" autocomplete="off" autocapitalize="words" maxlength="200" aria-label="Prénoms des joueurs" placeholder="Léa, Tom, Papi…">' +
      '<button class="btn small">Ajouter</button></form>' +
      (list.length ? '<ul class="chips">' + list.map(function (n, i) {
        return '<li><button data-do="removePlayer" data-arg="' + i + '" aria-label="Retirer ' + G.esc(n) + '">' + G.esc(n) + ' <span aria-hidden="true">✕</span></button></li>';
      }).join("") + '</ul>' : "");
  }

  function refreshPlayers() {
    var box = document.getElementById("players");
    box.innerHTML = playersInner(box.querySelector(".hint").innerHTML);
    if (G.onPlayers) G.onPlayers();
  }

  G.actions.addPlayers = function () {
    var list = G.players();
    document.getElementById("player-name").value.split(/[,;\n]/).forEach(function (raw) {
      var name = raw.replace(/\s+/g, " ").trim().slice(0, 24);
      if (!name || list.length >= 30) return;
      var out = name, n = 2;
      while (list.some(function (x) { return x.toLowerCase() === out.toLowerCase(); })) out = name + " " + n++;
      list.push(out);
    });
    G.save("joueurs", list);
    refreshPlayers();
    document.getElementById("player-name").focus();
  };

  G.actions.removePlayer = function (i) {
    var list = G.players();
    list.splice(Number(i), 1);
    G.save("joueurs", list);
    refreshPlayers();
  };

  // Un choix parmi plusieurs, présenté en boutons côte à côte.
  G.choiceHtml = function (action, options, value) {
    return '<div class="segments" role="group">' + options.map(function (o) {
      return '<button data-do="' + action + '" data-arg="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(value)) + '">' + o[1] + '</button>';
    }).join("") + '</div>';
  };
  G.pressChoice = function (el) {
    el.parentNode.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === el); });
  };
})();

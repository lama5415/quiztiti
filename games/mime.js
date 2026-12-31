/* Mime Titi : deux équipes font deviner les mêmes mots en trois manches, d'abord en
   parlant, puis avec un seul mot, enfin en mimant. Un seul téléphone, tenu par celui
   qui fait deviner. Une manche finit quand tous les mots sont trouvés. */

(function () {
  "use strict";

  var G = window.Jeux, C = window.Contenu, A = G.actions, esc = G.esc;
  var TEAMS = [
    { name: "Équipe Titi", who: "titi", hat: "beret" },
    { name: "Équipe Chouquette", who: "chouquette", hat: "" }
  ];
  var ROUNDS = [
    { title: "Parlez !", rule: "Dites tout ce que vous voulez, sauf le mot ou un mot de la même famille.", short: "En parlant" },
    { title: "Un seul mot !", rule: "Un seul mot par carte, pas un de plus. Tout le monde connaît déjà les réponses.", short: "Un seul mot" },
    { title: "Mimez !", rule: "Plus un mot, plus un bruit. Tout se joue avec le corps.", short: "En mimant" }
  ];
  // { words, pile, round, team, members: [[], []], next: [0, 0], points: [[0, 0, 0], [0, 0, 0]], turn: [{ word, ok }], timer }
  var s = null;

  G.routes.mime = function () {
    s = { members: [[], []] };
    G.cleanup = function () { clearInterval(s.timer); s = null; G.onPlayers = null; };
    setup();
  };

  function option(key, fallback) { return G.load("mime." + key, fallback); }
  function theme() {
    return C.mime.filter(function (t) { return t.id === option("theme", ""); })[0] || C.mime[0];
  }

  /* ---------------- Réglages et équipes ---------------- */

  function setup() {
    G.live = false;
    G.onPlayers = null;
    G.show("mime", '<div class="hero">' + window.drawMascot("titi", "proud", "beret") + '<h1>Mime Titi</h1></div>' +
      '<ol class="rules"><li>Deux équipes. Chacun son tour, on prend le téléphone et on fait deviner un maximum de mots à son équipe.</li>' +
      '<li>Trois manches avec les mêmes mots : en parlant, puis en un seul mot, puis en mimant.</li>' +
      '<li>Chaque mot a son dessin. Un petit hésite ? Un adversaire lui souffle le mot à l\'oreille.</li></ol>' +
      '<section class="panel"><h2>Version</h2>' +
      G.choiceHtml("mimeTheme", C.mime.map(function (t) { return [t.id, t.name]; }), theme().id) + '</section>' +
      '<section class="panel"><h2>Partie</h2>' +
      G.choiceHtml("mimeCount", [[15, "15 mots"], [25, "25 mots"], [35, "35 mots"]], option("nombre", 25)) +
      G.choiceHtml("mimeTime", [[30, "30 secondes"], [45, "45 secondes"], [60, "1 minute"]], option("temps", 45)) + '</section>' +
      G.playersHtml("Facultatif. À partir de quatre prénoms, le jeu fait les équipes et dit à qui est le tour.") +
      '<div class="actions"><button class="btn big" data-do="mimeTeams">C\'est parti</button></div>');
  }
  A.mimeSetup = setup;
  A.mimeTheme = function (id, el) { G.save("mime.theme", id); G.pressChoice(el); };
  A.mimeCount = function (n, el) { G.save("mime.nombre", Number(n)); G.pressChoice(el); };
  A.mimeTime = function (n, el) { G.save("mime.temps", Number(n)); G.pressChoice(el); };

  A.mimeTeams = function () {
    var list = G.shuffle(G.players()), half = Math.ceil(list.length / 2);
    if (list.length < 4) { s.members = [[], []]; A.mimeStart(); return; }
    s.members = [list.slice(0, half), list.slice(half)];
    renderTeams();
  };

  function renderTeams() {
    var ready = s.members[0].length > 1 && s.members[1].length > 1;
    G.show("mime", '<h1>Les équipes</h1><p class="lead">Touchez un prénom pour le changer d\'équipe. Pensez à partager les petits et les grands.</p><div class="teams">' +
      TEAMS.map(function (t, k) {
        return '<section class="panel">' + window.drawMascot(t.who, "happy", t.hat) + '<h2>' + t.name + '</h2><div class="names">' + s.members[k].map(function (n, i) {
          return '<button data-do="mimeSwap" data-arg="' + k + '-' + i + '">' + esc(n) + '</button>';
        }).join("") + '</div></section>';
      }).join("") + '</div><div class="actions"><button class="btn big" data-do="mimeStart"' + (ready ? "" : " disabled") + '>' + (ready ? "Commencer" : "Deux joueurs par équipe") + '</button>' +
      '<button class="btn ghost" data-do="mimeTeams">Mélanger encore</button></div>');
  }

  A.mimeSwap = function (arg) {
    var k = Number(arg.split("-")[0]), name = s.members[k].splice(Number(arg.split("-")[1]), 1)[0];
    s.members[1 - k].push(name);
    renderTeams();
  };

  /* ---------------- Déroulé ---------------- */

  A.mimeStart = function () {
    var t = theme();
    s.words = G.draw("mime." + t.id, t.words, Math.min(option("nombre", 25), t.words.length), function (w) { return w[1]; });
    s.version = t.name;
    s.round = 0;
    s.team = Math.floor(Math.random() * 2);
    s.next = [0, 0];
    s.points = [[0, 0, 0], [0, 0, 0]];
    s.pile = G.shuffle(s.words);
    G.live = true;
    G.keepAwake(true);
    intro();
  };

  function intro() {
    var r = ROUNDS[s.round];
    G.show("mime", '<div class="stage"><p class="over">Manche ' + (s.round + 1) + ' / 3</p><h1 class="category">' + r.title + '</h1><p class="lead">' + r.rule + '</p></div>' +
      (s.round ? scoresHtml() : "") +
      '<div class="actions"><button class="btn big" data-do="mimeReady">On y va</button></div>', esc(s.version));
  }

  // Celui dont c'est le tour, ou "" si on joue sans prénoms.
  function player() {
    var m = s.members[s.team];
    return m.length ? m[s.next[s.team] % m.length] : "";
  }

  A.mimeReady = function () {
    var name = player(), t = TEAMS[s.team];
    G.show("mime", '<div class="stage">' + window.drawMascot(t.who, "happy", t.hat) + '<p class="over">' + t.name + '</p>' +
      '<h1 class="category">' + (name ? "À " + esc(name) : "À vous !") + '</h1><p class="lead">' +
      (name ? "Prenez le téléphone et placez-vous face à votre équipe." : "L'un de vous prend le téléphone et se place face à son équipe.") +
      ' Encore ' + G.plural(s.pile.length, "mot") + ' à trouver.</p></div>' +
      '<div class="actions"><button class="btn big" data-do="mimeGo">Lancer le chrono</button></div>', ROUNDS[s.round].short);
  };

  A.mimeGo = function () {
    s.turn = [];
    s.limit = option("temps", 45) * 1000;
    s.end = Date.now() + s.limit;
    s.second = null;
    card();
    clearInterval(s.timer);
    s.timer = setInterval(tick, 100);
  };

  function card() {
    var w = s.pile[0];
    G.show("mime", '<div class="clock" id="clock"><strong></strong><div><i></i></div></div>' +
      '<div class="stage word"><span class="emoji" aria-hidden="true">' + w[0] + '</span><h1 class="category">' + esc(w[1]) + '</h1></div>' +
      '<div class="duo"><button class="btn big ghost" data-do="mimePass"' + (s.pile.length > 1 ? "" : " disabled") + '>Passer</button>' +
      '<button class="btn big" data-do="mimeFound">Trouvé !</button></div>', ROUNDS[s.round].short + " · " + s.turn.length + " 🍌");
    clock();
  }

  function clock() {
    var left = Math.max(s.end - Date.now(), 0), el = document.getElementById("clock");
    el.querySelector("strong").textContent = Math.ceil(left / 1000);
    el.querySelector("i").style.width = left / s.limit * 100 + "%";
    el.className = left <= 10000 ? "clock last" : "clock";
    return left;
  }

  function tick() {
    var left = clock(), second = Math.ceil(left / 1000);
    if (!left) {
      // Le mot affiché reste proposé au bilan : il a peut-être été trouvé à la dernière seconde.
      s.turn.push({ word: s.pile.shift(), ok: false });
      G.sound.lose();
      if (navigator.vibrate) navigator.vibrate(400);
      recap("Temps écoulé !");
    } else if (second <= 5 && second !== s.second) {
      s.second = second;
      G.sound.tick(second % 2);
    }
  }

  A.mimePass = function () {
    s.pile.push(s.pile.shift());
    card();
  };

  A.mimeFound = function () {
    s.turn.push({ word: s.pile.shift(), ok: true });
    G.sound.tick(true);
    if (s.pile.length) { card(); return; }
    G.sound.win();
    recap("Tous les mots sont passés !");
  };

  function turnPoints() { return s.turn.filter(function (t) { return t.ok; }).length; }

  function recap(title) {
    clearInterval(s.timer);
    G.show("mime", '<div class="stage"><p class="over">' + title + '</p><h1 class="category" id="mime-gain"></h1>' +
      '<p class="lead">Une erreur ? Touchez un mot pour la corriger.</p></div><div class="found">' + s.turn.map(function (t, i) {
        return '<button data-do="mimeToggle" data-arg="' + i + '" aria-pressed="' + t.ok + '"><span aria-hidden="true">' + t.word[0] + '</span> ' + esc(t.word[1]) + '</button>';
      }).join("") + '</div><div class="actions"><button class="btn big" data-do="mimeNext">Valider</button></div>', ROUNDS[s.round].short);
    gain();
  }

  function gain() { document.getElementById("mime-gain").textContent = "+" + G.plural(turnPoints(), "banane"); }

  A.mimeToggle = function (i, el) {
    var t = s.turn[Number(i)];
    t.ok = !t.ok;
    el.setAttribute("aria-pressed", t.ok);
    gain();
  };

  A.mimeNext = function () {
    s.points[s.team][s.round] += turnPoints();
    // Les mots ratés retournent dans la pile.
    s.pile = G.shuffle(s.pile.concat(s.turn.filter(function (t) { return !t.ok; }).map(function (t) { return t.word; })));
    s.next[s.team]++;
    s.team = 1 - s.team;
    if (s.pile.length) { A.mimeReady(); return; }
    s.round++;
    if (s.round >= ROUNDS.length) { finish(); return; }
    s.pile = G.shuffle(s.words);
    intro();
  };

  /* ---------------- Scores ---------------- */

  function total(k) { return s.points[k].reduce(function (a, n) { return a + n; }, 0); }

  function scoresHtml() {
    return '<div class="teams">' + TEAMS.map(function (t, k) {
      return '<section class="panel"><h2>' + t.name + '</h2><p class="total">' + total(k) + '</p></section>';
    }).join("") + '</div>';
  }

  function finish() {
    var a = total(0), b = total(1), win = TEAMS[a >= b ? 0 : 1];
    G.live = false;
    G.sound.win();
    G.show("mime", '<div class="stage">' + (a === b
      ? '<p class="over">Même score</p><h1 class="category">Égalité !</h1>'
      : window.drawMascot(win.who, "proud", "couronne") + '<p class="over">Victoire</p><h1 class="category">' + win.name + '</h1>') + '</div>' + scoresHtml() +
      '<div class="actions"><button class="btn big" data-do="mimeStart">Rejouer</button><button class="btn ghost" data-do="mimeSetup">Changer de version</button></div>');
  }
})();

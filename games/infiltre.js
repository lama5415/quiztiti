/* Le Ouistiti infiltré : le téléphone passe de main en main, chacun lit le mot secret.
   L'infiltré n'a que la catégorie. On donne un indice chacun, puis on accuse. */

(function () {
  "use strict";

  var G = window.Jeux, C = window.Contenu, A = G.actions;
  var MIN_PLAYERS = 4;
  var s = null; // { word, names, spies: [indices], turn, hearts, found: [], accused: [], starter }

  G.routes.infiltre = function () {
    s = null;
    G.cleanup = function () { s = null; G.onPlayers = null; };
    setup();
  };

  function spyCount(n) { return n >= 8 ? 2 : 1; }

  function setup() {
    G.live = false;
    G.show("infiltre", '<div class="hero">' + window.drawMascot("titi", "sulky", "gavroche") + '<h1>Le Ouistiti infiltré</h1></div>' +
      '<ol class="rules"><li>Le téléphone fait le tour. Chacun regarde le mot secret, sans le montrer.</li>' +
      '<li>L\'infiltré ne reçoit que la catégorie, et doit faire semblant de savoir.</li>' +
      '<li>À tour de rôle, dites un indice en un mot. Deux tours, puis tout le monde montre un suspect du doigt.</li></ol>' +
      G.playersHtml("Dans l'ordre où vous êtes assis. Un petit peut jouer avec un grand : ajoutez « Tom et Papa ».") +
      '<div class="actions"><button class="btn big" id="spy-start" data-do="spyStart"></button></div>');
    G.onPlayers = startLabel;
    startLabel();
  }

  function startLabel() {
    var n = G.players().length, b = document.getElementById("spy-start");
    b.disabled = n < MIN_PLAYERS;
    b.textContent = n < MIN_PLAYERS ? "Il faut " + MIN_PLAYERS + " joueurs" : "Distribuer les mots" + (spyCount(n) > 1 ? " (2 infiltrés)" : "");
  }

  A.spyStart = function () {
    var names = G.players();
    var order = G.shuffle(names.map(function (_, i) { return i; }));
    s = {
      word: G.draw("mots", C.mots, 1, function (m) { return m[1]; })[0],
      names: names,
      spies: order.slice(0, spyCount(names.length)),
      starter: Math.floor(Math.random() * names.length),
      turn: 0,
      hearts: names.length >= 7 ? 3 : 2,
      accused: []
    };
    G.live = true;
    G.onPlayers = null;
    G.keepAwake(true);
    pass();
  };

  function pass() {
    if (s.turn >= s.names.length) { talk(); return; }
    var name = G.esc(s.names[s.turn]);
    G.show("infiltre", '<div class="stage"><p class="over">Passez le téléphone à</p><h1 class="category">' + name + '</h1>' +
      '<p class="lead">Les autres regardent ailleurs.</p></div>' +
      '<div class="actions"><button class="btn big" data-do="spySee">Voir mon mot</button></div>', (s.turn + 1) + " / " + s.names.length);
  }

  // Même présentation pour tous : de loin, rien ne distingue l'infiltré.
  A.spySee = function () {
    var spy = s.spies.indexOf(s.turn) !== -1;
    G.show("infiltre", '<div class="stage secret"><span class="emoji" aria-hidden="true">' + (spy ? "🐒" : s.word[0]) + '</span>' +
      '<h1 class="category">' + (spy ? "Tu es l'infiltré !" : G.esc(s.word[1])) + '</h1>' +
      '<p class="lead">Catégorie : ' + G.esc(s.word[2]) + '</p></div>' +
      '<div class="actions"><button class="btn big" data-do="spyHide">C\'est vu, cacher</button></div>', (s.turn + 1) + " / " + s.names.length);
  };

  A.spyHide = function () { s.turn++; pass(); };

  function hearts() {
    return '<span aria-label="' + G.plural(s.hearts, "erreur") + ' possible' + (s.hearts > 1 ? "s" : "") + '">' + new Array(s.hearts + 1).join("❤️") + '</span>';
  }

  function left() {
    return s.spies.filter(function (i) { return s.accused.indexOf(i) === -1; }).length;
  }

  function talk() {
    G.show("infiltre", '<div class="stage"><p class="over">' + G.esc(s.names[s.starter]) + ' commence</p>' +
      '<h1 class="category">Un indice chacun, en un seul mot</h1>' +
      '<p class="lead">Deux tours de table. Assez clair pour prouver que vous savez, assez flou pour ne pas aider ' +
      (left() > 1 ? "les " + left() + " infiltrés" : "l'infiltré") + '.</p></div>' +
      '<div class="actions"><button class="btn big" data-do="spyVote">On accuse</button></div>', hearts());
  }

  A.spyVote = function () {
    G.show("infiltre", '<div class="stage"><h1>À trois, montrez votre suspect du doigt</h1>' +
      '<p class="lead">Touchez le nom le plus désigné. Encore ' + G.plural(s.hearts, "erreur") + ' avant la victoire ' +
      (left() > 1 ? "des infiltrés" : "de l'infiltré") + '.</p></div>' +
      '<div class="names">' + s.names.map(function (n, i) {
        return '<button data-do="spyAccuse" data-arg="' + i + '"' + (s.accused.indexOf(i) !== -1 ? " disabled" : "") + '>' + G.esc(n) + '</button>';
      }).join("") + '</div><div class="actions"><button class="btn ghost" data-do="spyTalk">Encore un tour d\'indices</button></div>', hearts());
  };
  A.spyTalk = talk;

  A.spyAccuse = function (arg) {
    var i = Number(arg), name = G.esc(s.names[i]);
    s.accused.push(i);
    if (s.spies.indexOf(i) === -1) {
      s.hearts--;
      G.sound.lose();
      if (!s.hearts) { finish(false, "Raté, " + name + " connaissait le mot."); return; }
      G.show("infiltre", '<div class="stage"><span class="emoji" aria-hidden="true">😇</span><h1 class="category">' + name + ' connaissait le mot</h1>' +
        '<p class="lead">Une erreur de plus. ' + name + ' continue de jouer.</p></div>' +
        '<div class="actions"><button class="btn big" data-do="spyTalk">Un tour d\'indices</button><button class="btn ghost" data-do="spyVote">Accuser quelqu\'un d\'autre</button></div>', hearts());
      return;
    }
    G.sound.win();
    if (left()) {
      G.show("infiltre", '<div class="stage"><span class="emoji" aria-hidden="true">🐒</span><h1 class="category">Démasqué !</h1>' +
        '<p class="lead">' + name + ' était infiltré. Il en reste un.</p></div>' +
        '<div class="actions"><button class="btn big" data-do="spyTalk">Un tour d\'indices</button><button class="btn ghost" data-do="spyVote">Accuser tout de suite</button></div>', hearts());
      return;
    }
    G.show("infiltre", '<div class="stage"><span class="emoji" aria-hidden="true">🐒</span><h1 class="category">Démasqué !</h1>' +
      '<p class="lead">Dernière chance pour ' + name + ' : deviner le mot secret, en un seul essai.</p></div>' +
      '<div class="actions"><button class="btn big" data-do="spyLast" data-arg="0">Mot raté</button><button class="btn big alt" data-do="spyLast" data-arg="1">Mot trouvé</button></div>');
  };

  A.spyLast = function (found) {
    if (found === "1") finish(false, "Le mot secret a été deviné.");
    else finish(true, "Le secret est bien gardé.");
  };

  function finish(villageWins, why) {
    G.live = false;
    if (villageWins) G.sound.win(); else G.sound.lose();
    var spies = s.spies.map(function (i) { return G.esc(s.names[i]); }).join(" et ");
    G.show("infiltre", '<div class="stage">' + window.drawMascot("titi", villageWins ? "sulky" : "proud", "gavroche") +
      '<h1 class="category">' + (villageWins ? "Le groupe gagne" : s.spies.length > 1 ? "Les infiltrés gagnent" : "L'infiltré gagne") + '</h1>' +
      '<p class="lead">' + why + '</p>' +
      '<p class="lead">Le mot : <strong>' + s.word[0] + ' ' + G.esc(s.word[1]) + '</strong><br>' + (s.spies.length > 1 ? "Infiltrés" : "Infiltré") + ' : <strong>' + spies + '</strong></p></div>' +
      '<div class="actions"><button class="btn big" data-do="spyStart">Rejouer</button><button class="btn ghost" data-do="spySetup">Changer les joueurs</button></div>');
  }
  A.spySetup = setup;
})();

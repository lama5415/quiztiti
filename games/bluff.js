/* Le Bluff de Titi : chaque équipe invente une fausse réponse, puis vote pour celle
   qu'elle croit vraie. +2 bananes si on trouve la vraie, +1 par équipe piégée.

   L'appareil qui ouvre la partie fait autorité : il tire les questions, reçoit les
   bluffs et les votes, et compte les points. Les autres téléphones s'y connectent en
   direct (WebRTC) ; le serveur public PeerJS ne sert qu'à les mettre en relation.
   Une équipe peut aussi jouer « sur cet appareil » : si le réseau bloque, tout le
   monde joue ainsi, en se passant le téléphone. */

(function () {
  "use strict";

  var G = window.Jeux, C = window.Contenu, A = G.actions, esc = G.esc;
  var PREFIX = "quiztiti-bluff-";
  var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans I, O, 0 ni 1
  var MAX_TEAMS = 14;
  var LIE_MAX = 50;   // longueur d'un bluff
  var MIN_CHOICES = 5; // Titi complète avec ses propres bluffs
  var b = null; // partie en cours : { role: "host" | "guest", … }

  function norm(s) {
    return String(s).toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  // Pour comparer deux réponses : sans l'article du début.
  function bare(s) { return norm(s).replace(/^(?:un|une|des|du|de la|de l|de|d|le|la|les|l) /, ""); }

  // Même allure que les vraies réponses : majuscule au début, pas de point à la fin.
  function tidy(s) {
    var t = String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, LIE_MAX).replace(/[\s.…!]+$/, "");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function loadPeer(done) {
    G.loadScript("../js/vendor/peerjs.min.js", function () { return !!window.Peer; }, done);
  }

  function stop() {
    var old = b;
    b = null;
    if (!old) return;
    clearTimeout(old.timeout);
    if (old.role === "host") old.teams.forEach(function (t) { send(t, { t: "bye" }); });
    // Petit délai pour laisser partir le dernier message.
    if (old.peer) setTimeout(function () { old.peer.destroy(); }, 300);
  }

  /* ================ Côté hôte ================ */

  function host() {
    b = {
      role: "host", net: "wait", teams: [], nextId: 1, phase: "lobby", index: 0, questions: [],
      count: G.load("bluff.nombre", 8), theme: G.load("bluff.theme", "tout")
    };
    G.cleanup = stop;
    G.keepAwake(true);
    render();
    connect(b, 3);
  }

  function connect(m, tries) {
    m.net = "wait";
    loadPeer(function (ok) {
      if (b !== m) return;
      if (!ok) { netFailed(m); return; }
      m.code = "";
      for (var i = 0; i < 5; i++) m.code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      var peer = m.peer = new window.Peer(PREFIX + m.code), opened = false;
      m.timeout = setTimeout(function () { if (b === m && !opened) { peer.destroy(); netFailed(m); } }, 15000);
      peer.on("open", function () {
        if (b !== m || opened) return;
        opened = true;
        clearTimeout(m.timeout);
        m.net = "open";
        if (m.phase === "lobby") render();
      });
      peer.on("connection", function (conn) {
        if (b !== m) { conn.close(); return; }
        conn.on("data", function (msg) { if (b === m) receive(conn, msg); });
        conn.on("close", function () { if (b === m) lost(conn); });
        conn.on("error", function () { if (b === m) lost(conn); });
      });
      // Les équipes déjà là ne dépendent plus du service ; on s'y rattache pour les suivantes.
      peer.on("disconnected", function () {
        if (b !== m || !opened) return;
        setTimeout(function () { if (b === m && peer.disconnected && !peer.destroyed) peer.reconnect(); }, 3000);
      });
      peer.on("error", function (err) {
        if (b !== m || opened) return;
        clearTimeout(m.timeout);
        peer.destroy();
        if (err.type === "unavailable-id" && tries > 1) connect(m, tries - 1);
        else netFailed(m);
      });
    });
  }

  function netFailed(m) {
    m.net = "failed";
    if (m.phase === "lobby") render();
  }
  A.bluffRetry = function () { connect(b, 3); render(); };

  function addTeam(name, key, conn) {
    var base = String(name == null ? "" : name).replace(/\s+/g, " ").trim().slice(0, 20) || "Équipe", out = base, n = 2;
    while (b.teams.some(function (t) { return t.name.toLowerCase() === out.toLowerCase(); })) out = base + " " + n++;
    var team = { id: b.nextId++, name: out, key: key, conn: conn, online: true, points: 0, gain: 0, lie: null, vote: null };
    b.teams.push(team);
    return team;
  }

  function send(team, msg) { if (team.conn && team.online && team.conn.open) team.conn.send(msg); }
  function teamOf(conn) { return b.teams.filter(function (t) { return t.conn === conn; })[0]; }

  function receive(conn, msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.t === "join") {
      if (typeof msg.key !== "string" || !msg.key) return;
      var team = b.teams.filter(function (t) { return t.conn && t.key === msg.key; })[0];
      if (team) { // une équipe déconnectée revient : elle retrouve ses points
        var old = team.conn;
        team.conn = conn;
        team.online = true;
        if (old !== conn) old.close();
      } else {
        if (b.teams.length >= MAX_TEAMS) { conn.send({ t: "refused" }); return; }
        team = addTeam(msg.name, msg.key, conn);
      }
      if (b.phase === "lobby") broadcast();
      else { send(team, viewFor(team)); waiting(); }
      return;
    }
    var who = teamOf(conn);
    if (!who || msg.q !== b.index) return;
    if (msg.t === "lie") {
      var why = submitLie(who, msg.text);
      if (why) send(who, { t: "nope", why: why });
      else progress(who);
    } else if (msg.t === "vote" && submitVote(who, msg.i)) {
      progress(who);
    }
  }

  function lost(conn) {
    var team = teamOf(conn);
    if (!team || !team.online) return;
    team.online = false;
    if (b.phase === "lobby") {
      b.teams.splice(b.teams.indexOf(team), 1);
      broadcast();
    } else progress(null);
  }

  /* ----- Déroulé ----- */

  function pool() {
    var ids = b.theme === "tout" ? Object.keys(C.bluff) : [b.theme];
    return ids.reduce(function (all, id) { return all.concat(C.bluff[id] || []); }, []);
  }
  function draw(n) { return G.draw("bluff", pool(), n, function (q) { return q.q; }); }

  A.bluffStart = function () {
    b.teams = b.teams.filter(function (t) { return t.online; });
    if (b.teams.length < 2) return;
    b.teams.forEach(function (t) { t.points = 0; });
    b.questions = draw(b.count);
    b.index = 0;
    G.live = true;
    write();
  };

  function write() {
    b.phase = "write";
    b.ready = null;
    b.teams.forEach(function (t) { t.lie = null; t.vote = null; t.gain = 0; });
    broadcast();
  }

  // Renvoie "" si le bluff est accepté, sinon la raison du refus.
  function submitLie(team, text) {
    if (b.phase !== "write" || team.lie !== null) return "";
    var lie = tidy(text), q = b.questions[b.index];
    if (!norm(lie)) return "Écrivez au moins un mot.";
    if (bare(lie) === bare(q.r) || new RegExp("\\b(?:" + q.mot + ")\\b").test(norm(lie))) {
      return "Aïe, trop près de la vérité ! Inventez autre chose.";
    }
    if (bare(lie) === bare(q.ex)) return "Ça, c'est l'exemple de Titi. Trouvez mieux !";
    team.lie = lie;
    return "";
  }

  function submitVote(team, i) {
    if (b.phase !== "vote" || team.vote !== null) return false;
    if (typeof i !== "number" || !b.choices[i] || b.choices[i].by.indexOf(team.id) !== -1) return false;
    team.vote = i;
    return true;
  }

  function pending() {
    var field = b.phase === "write" ? "lie" : "vote";
    return b.teams.filter(function (t) { return t.online && t[field] === null; });
  }

  // Une équipe a répondu (ou s'est déconnectée) : on avance si tout le monde a fini.
  function progress(team) {
    if (b.phase !== "write" && b.phase !== "vote") return;
    if (b.teams.some(function (t) { return t.online; }) && !pending().length) { advance(); return; }
    if (team) {
      send(team, viewFor(team));
      if (!team.conn) { b.ready = null; render(); }
    }
    waiting();
  }

  function advance() { if (b.phase === "write") vote(); else result(); }
  A.bluffForce = advance;

  function vote() {
    var q = b.questions[b.index], choices = [{ text: q.r, real: true, by: [] }];
    b.teams.forEach(function (t) {
      if (t.lie === null) return;
      var same = choices.filter(function (c) { return !c.real && bare(c.text) === bare(t.lie); })[0];
      if (same) same.by.push(t.id);
      else choices.push({ text: t.lie, by: [t.id] });
    });
    // Titi glisse toujours au moins un bluff, et complète si on est peu nombreux.
    G.shuffle(q.faux).forEach(function (text, i) {
      if (i && choices.length >= MIN_CHOICES) return;
      if (!choices.some(function (c) { return bare(c.text) === bare(text); })) choices.push({ text: text, by: [], titi: true });
    });
    b.choices = G.shuffle(choices);
    b.phase = "vote";
    b.ready = null;
    broadcast();
  }

  function result() {
    b.phase = "result";
    b.teams.forEach(function (t) {
      if (t.vote === null) return;
      var choice = b.choices[t.vote];
      if (choice.real) t.gain += 2;
      b.teams.forEach(function (author) { if (choice.by.indexOf(author.id) !== -1) author.gain++; });
    });
    b.teams.forEach(function (t) { t.points += t.gain; });
    broadcast();
  }

  A.bluffNext = function () {
    if (b.index + 1 >= b.questions.length) { finish(); return; }
    b.index++;
    write();
  };
  A.bluffEnd = finish;

  function finish() {
    b.phase = "end";
    G.live = false;
    broadcast();
    G.sound.win();
  }

  A.bluffSkip = function () {
    b.questions[b.index] = draw(1)[0];
    write();
  };

  A.bluffLobby = function () { b.phase = "lobby"; broadcast(); };

  /* ----- Ce que voit une équipe (jamais la vraie réponse avant la fin) ----- */

  function names(list) { return list.map(function (t) { return t.name; }); }

  function viewFor(team) {
    var v = { t: b.phase, me: team ? team.name : "" };
    if (b.phase === "lobby") { v.teams = names(b.teams); return v; }
    v.board = b.teams.slice().sort(function (x, y) { return y.points - x.points; }).map(function (t) { return { name: t.name, points: t.points, gain: t.gain }; });
    if (b.phase === "end") return v;
    var q = b.questions[b.index];
    v.q = b.index;
    v.total = b.questions.length;
    v.text = q.q;
    if (b.phase === "write") {
      v.ex = q.ex;
      v.lie = team ? team.lie : null;
    } else if (b.phase === "vote") {
      v.choices = b.choices.map(function (c) { return c.text; });
      v.mine = team ? b.choices.map(function (c) { return c.by.indexOf(team.id) !== -1; }).indexOf(true) : -1;
      v.vote = team ? team.vote : null;
    } else {
      v.info = q.info;
      v.gain = team ? team.gain : 0;
      v.reveal = b.choices.map(function (c, i) {
        return {
          text: c.text, real: !!c.real, titi: !!c.titi,
          by: names(b.teams.filter(function (t) { return c.by.indexOf(t.id) !== -1; })),
          fooled: names(b.teams.filter(function (t) { return t.vote === i; }))
        };
      }).filter(function (c) { return !c.titi || c.fooled.length; })
        .sort(function (x, y) { return x.real - y.real || x.fooled.length - y.fooled.length; });
      return v;
    }
    v.waiting = names(pending());
    return v;
  }

  function broadcast() {
    b.teams.forEach(function (t) { send(t, viewFor(t)); });
    render();
  }

  // Met à jour « on attend… » sans redessiner : quelqu'un est peut-être en train d'écrire.
  function waiting() {
    if (b.phase !== "write" && b.phase !== "vote") return;
    var list = names(pending());
    b.teams.forEach(function (t) { send(t, { t: "wait", names: list }); });
    setWaiting(list);
  }

  /* ----- Écrans de l'hôte ----- */

  function locals() { return b.teams.filter(function (t) { return !t.conn; }); }

  function render() {
    if (b.phase === "lobby") { renderLobby(); return; }
    var v = viewFor(null), side = b.net === "open" ? "Code " + b.code : "";
    if (b.phase === "end") {
      G.show("bluff", endHtml(v) + '<div class="actions"><button class="btn big" data-do="bluffStart">Rejouer</button><button class="btn ghost" data-do="bluffLobby">Changer les équipes</button></div>', side);
      return;
    }
    if (b.phase === "result") {
      var last = b.index + 1 >= b.questions.length;
      G.show("bluff", resultHtml(v) + '<div class="actions"><button class="btn big" data-do="bluffNext">' + (last ? "Voir le podium" : "Question suivante") + '</button>' +
        (last ? "" : '<button class="btn ghost" data-do="bluffEnd">Terminer ici</button>') + '</div>', side);
      return;
    }
    // Écriture ou vote : les équipes de cet appareil passent une par une.
    var here = pending().filter(function (t) { return !t.conn; })[0], html = questionHtml(v);
    if (here && locals().length > 1 && b.ready !== here.id) {
      html += '<section class="panel turn"><p class="over">Passez l\'appareil à</p><h2 class="who">' + esc(here.name) + '</h2>' +
        '<p class="hint">Les autres regardent ailleurs.</p><button class="btn big" data-do="bluffReady" data-arg="' + here.id + '">C\'est nous</button></section>';
    } else if (here) {
      var mine = viewFor(here);
      html += b.phase === "write" ? lieForm(mine) : choicesHtml(mine);
    } else if (b.phase === "vote") {
      html += choicesHtml(v);
    } else {
      html += '<p class="lead center">Inventez une fausse réponse sur vos téléphones.</p>';
    }
    G.show("bluff", html + waitingHtml(v.waiting) + '<div class="actions quiet">' +
      '<button class="btn ghost" data-do="bluffForce">' + (b.phase === "write" ? "Passer au vote sans attendre" : "Voir le résultat sans attendre") + '</button>' +
      (b.phase === "write" ? '<button class="btn ghost" data-do="bluffSkip">Changer de question</button>' : "") + '</div>', side);
  }

  A.bluffReady = function (id) { b.ready = Number(id); render(); };

  function link() { return location.href.split("#")[0] + "#bluff=" + b.code; }

  function renderLobby() {
    var typed = document.getElementById("team-name"), focus = typed && document.activeElement === typed;
    var enough = b.teams.length > 1;
    G.show("bluff", '<div class="hero">' + window.drawMascot("titi", "proud", "hautdeforme") + '<h1>Le Bluff de Titi</h1></div>' +
      '<div class="lobby"><section class="panel join"><h2>Avec vos téléphones</h2>' +
      (b.net === "open"
        ? '<div id="qr"></div><div class="code">' + b.code + '</div><p class="hint">Scannez, ou ouvrez <strong>' + esc((location.host + location.pathname).replace(/index\.html$/, "")) +
          '</strong> et tapez le code.</p><button class="btn small" data-do="bluffShare">Envoyer le lien</button>'
        : b.net === "wait" ? '<p class="hint">Ouverture de la partie…</p>'
          : '<p class="hint">Le réseau ne laisse pas les téléphones se connecter. Vous pouvez jouer sur cet appareil, en vous le passant.</p><button class="btn small" data-do="bluffRetry">Réessayer</button>') +
      '</section><section class="panel"><h2>Équipes (' + b.teams.length + ')</h2>' +
      (b.teams.length ? '<ul class="chips">' + b.teams.map(function (t) {
        return '<li>' + (t.conn ? '<span>' + esc(t.name) + '</span>'
          : '<button data-do="bluffRemove" data-arg="' + t.id + '" aria-label="Retirer ' + esc(t.name) + '">' + esc(t.name) + ' <span aria-hidden="true">✕</span></button>') + '</li>';
      }).join("") + '</ul>' : '<p class="hint">Personne pour l\'instant. Idéal : un grand et un petit par équipe.</p>') +
      '<form class="line" data-do="bluffLocal"><input id="team-name" type="text" maxlength="20" autocomplete="off" autocapitalize="words" aria-label="Nom d\'une équipe sur cet appareil" placeholder="Équipe sur cet appareil" value="' + esc(typed ? typed.value : "") + '">' +
      '<button class="btn small">Ajouter</button></form><p class="hint">Si cet écran est relié à la télé, n\'ajoutez personne ici : il affichera les questions pour tous.</p></section></div>' +
      '<section class="panel"><h2>Questions</h2>' +
      G.choiceHtml("bluffTheme", C.themes.map(function (t) { return [t.id, t.name]; }), b.theme) +
      G.choiceHtml("bluffCount", [[5, "5 questions"], [8, "8 questions"], [12, "12 questions"]], b.count) + '</section>' +
      '<div class="actions"><button class="btn big" data-do="bluffStart"' + (enough ? "" : " disabled") + '>' + (enough ? "Lancer la partie" : "Il faut 2 équipes") + '</button></div>');
    if (focus) {
      var input = document.getElementById("team-name");
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
    }
    if (b.net === "open") drawQr();
  }

  function drawQr() {
    var m = b;
    G.loadScript("vendor/qrcode.js?v=1", function () { return !!window.qrcode; }, function (ok) {
      var box = document.getElementById("qr");
      if (!ok || !box || b !== m) return;
      var qr = window.qrcode(0, "M");
      qr.addData(link());
      qr.make();
      box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: "QR code pour rejoindre la partie" });
    });
  }

  A.bluffLocal = function () {
    var input = document.getElementById("team-name"), name = input.value.trim();
    if (!name || b.teams.length >= MAX_TEAMS) return;
    addTeam(name, "", null);
    input.value = "";
    input.focus();
    broadcast();
  };
  A.bluffRemove = function (id) {
    b.teams = b.teams.filter(function (t) { return t.id !== Number(id); });
    broadcast();
  };
  A.bluffTheme = function (id, el) { b.theme = id; G.save("bluff.theme", id); G.pressChoice(el); };
  A.bluffCount = function (n, el) { b.count = Number(n); G.save("bluff.nombre", b.count); G.pressChoice(el); };

  A.bluffShare = function () {
    var url = link();
    if (navigator.share) navigator.share({ title: "Le Bluff de Titi", text: "Rejoins la partie avec le code " + b.code, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { G.toast("Lien copié."); }, function () { prompt("Lien de la partie :", url); });
    else prompt("Lien de la partie :", url);
  };

  /* ================ Morceaux d'écran, communs à l'hôte et aux équipes ================ */

  function questionHtml(v) {
    return '<div class="question"><p class="over">Question ' + (Number(v.q) + 1) + ' / ' + Number(v.total) + '</p><h1>' + esc(v.text) + '</h1></div>';
  }

  function lieForm(v) {
    return '<form class="panel lie" data-do="bluffLie"><label for="lie">' + esc(v.me) + ', votre fausse réponse</label>' +
      '<input id="lie" type="text" maxlength="' + LIE_MAX + '" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Par exemple : ' + esc(v.ex) + '" data-focus>' +
      '<p class="error" id="lie-error" role="alert"></p><button class="btn big">Envoyer le bluff</button></form>';
  }

  // Sans équipe (écran commun), les réponses sont seulement affichées.
  function choicesHtml(v) {
    var can = v.me && v.vote === null;
    return '<p class="lead center">' + (v.me && v.vote !== null ? "C'est voté." : (v.me ? esc(v.me) + ", quelle" : "Quelle") + " est la vraie réponse ?") + '</p><div class="choices">' +
      v.choices.map(function (text, i) {
        var mine = i === v.mine;
        return '<button data-do="bluffVote" data-arg="' + i + '" class="c' + i % 6 + (i === v.vote ? " picked" : "") + (mine ? " mine" : "") + '"' + (can && !mine ? "" : " disabled") + '>' +
          esc(text) + (mine ? "<small>votre bluff</small>" : "") + '</button>';
      }).join("") + '</div>';
  }

  function waitingText(list) { return list.length ? "On attend : " + list.join(", ") : ""; }
  function waitingHtml(list) { return '<p class="waiting" id="waiting">' + esc(waitingText(list)) + '</p>'; }
  function setWaiting(list) {
    var el = document.getElementById("waiting");
    if (el) el.textContent = waitingText(list);
  }

  function resultHtml(v) {
    var html = questionHtml(v) + '<ol class="reveal">';
    v.reveal.forEach(function (c, i) {
      var who = c.fooled.map(esc).join(", ");
      html += '<li class="' + (c.real ? "real" : "") + '" style="--i:' + i + '"><strong>' + esc(c.text) + '</strong><span>' +
        (c.real ? "La vraie réponse ! " + (who ? "Trouvée par " + who : "Personne ne l'a trouvée")
          : "Bluff signé " + (c.titi ? "Titi" : c.by.map(esc).join(" et ")) + ". " + (who ? "Dans le piège : " + who : "Personne n'y a cru")) + '</span></li>';
    });
    return html + '</ol><div class="after" style="--i:' + v.reveal.length + '"><p class="info">' + esc(v.info) + '</p>' +
      (v.me ? '<p class="gain">' + (Number(v.gain) ? "+" + G.plural(Number(v.gain), "banane") + " 🍌" : "Pas de banane cette fois") + '</p>' : "") + boardHtml(v, true) + '</div>';
  }

  function boardHtml(v, gains) {
    var html = '<ol class="board">';
    v.board.forEach(function (r) {
      // À égalité de points, même rang.
      var rank = v.board.filter(function (x) { return x.points > r.points; }).length;
      html += '<li' + (r.name === v.me ? ' class="me"' : '') + '><span>' + (["🥇", "🥈", "🥉"][rank] || (rank + 1) + ".") + ' ' + esc(r.name) + '</span><span>' +
        (gains && Number(r.gain) ? '<small>+' + Number(r.gain) + '</small> ' : '') + '<strong>' + Number(r.points) + ' 🍌</strong></span></li>';
    });
    return html + '</ol>';
  }

  function endHtml(v) {
    var best = v.board.length ? v.board[0].points : 0;
    var winners = v.board.filter(function (r) { return r.points === best; }).map(function (r) { return esc(r.name); });
    return '<div class="stage">' + window.drawMascot("titi", "proud", "couronne") + '<p class="over">' + (winners.length > 1 ? "Égalité au sommet" : "Meilleur bluff de la soirée") + '</p>' +
      '<h1 class="category">' + winners.join(" et ") + '</h1></div>' + boardHtml(v);
  }

  /* ----- Envoi d'un bluff ou d'un vote, depuis l'hôte ou une équipe ----- */

  A.bluffLie = function () {
    var text = document.getElementById("lie").value;
    if (b.role === "guest") {
      if (!tidy(text)) return;
      b.conn.send({ t: "lie", q: b.last.q, text: text.slice(0, 200) });
      return;
    }
    var team = pending().filter(function (t) { return !t.conn; })[0], why = submitLie(team, text);
    if (why) refuse(why);
    else progress(team);
  };

  function refuse(why) {
    var el = document.getElementById("lie-error"), input = document.getElementById("lie");
    if (!el) return;
    el.textContent = why;
    input.focus();
    input.select();
  }

  A.bluffVote = function (arg) {
    var i = Number(arg);
    if (b.role === "guest") {
      b.conn.send({ t: "vote", q: b.last.q, i: i });
      return;
    }
    var team = pending().filter(function (t) { return !t.conn; })[0];
    if (submitVote(team, i)) progress(team);
  };

  /* ================ Côté équipe ================ */

  function joinForm(code, error) {
    stop();
    G.live = false;
    G.show("bluff", '<div class="hero">' + window.drawMascot("titi", "proud", "hautdeforme") + '<h1>Rejoindre le Bluff</h1></div>' +
      '<form class="panel" data-do="bluffJoin">' + (error ? '<p class="error">' + esc(error) + '</p>' : "") +
      '<label for="join-code">Code de la partie</label><input id="join-code" type="text" maxlength="5" autocomplete="off" autocapitalize="characters" value="' + esc(code) + '" placeholder="K7RMX">' +
      '<label for="join-name">Nom de votre équipe</label><input id="join-name" type="text" maxlength="20" autocomplete="off" autocapitalize="words" value="' + esc(G.load("equipe", "")) + '" placeholder="Les Pandas"' + (code ? " data-focus" : "") + '>' +
      '<button class="btn big">Rejoindre</button></form>');
  }

  A.bluffJoin = function () {
    var code = document.getElementById("join-code").value.trim().toUpperCase(), name = document.getElementById("join-name").value.trim();
    if (!/^[A-Z0-9]{5}$/.test(code)) { G.toast("Le code compte 5 caractères."); return; }
    if (!name) { G.toast("Il manque le nom de l'équipe."); return; }
    G.save("equipe", name);
    G.setHash("bluff=" + code);
    G.cleanup = stop;
    G.keepAwake(true);
    join(code, name, 0);
  };

  // Identifie l'équipe, pour lui rendre ses points si elle se reconnecte.
  function key() {
    var k = null;
    try {
      k = sessionStorage.getItem("quiztiti.jeux.cle");
      if (!k) { k = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem("quiztiti.jeux.cle", k); }
    } catch (e) { /* stockage indisponible */ }
    return k || Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function message(title, text, buttons) {
    G.show("bluff", '<div class="stage"><h1 class="category">' + title + '</h1><p class="lead">' + esc(text) + '</p></div><div class="actions">' + (buttons || "") + '</div>');
  }

  // attempt > 0 : reconnexion automatique après une coupure.
  function join(code, name, attempt) {
    stop();
    var m = b = { role: "guest", code: code, name: name, last: null }, joined = false;
    message(attempt ? "Reconnexion…" : "Connexion…", "Partie " + code);

    function fail(text) {
      if (b !== m) return;
      clearTimeout(m.timeout);
      if (attempt && attempt < 5) { setTimeout(function () { if (b === m) join(code, name, attempt + 1); }, 1500); return; }
      if (attempt) {
        G.live = false;
        message("Partie interrompue", text, '<button class="btn big" data-do="bluffRejoin">Se reconnecter</button>');
      } else joinForm(code, text);
    }

    m.timeout = setTimeout(function () {
      if (!joined) fail("Connexion impossible. Ce réseau bloque peut-être les parties à plusieurs : essayez un autre Wi-Fi ou la 4G.");
    }, 15000);
    loadPeer(function (ok) {
      if (b !== m) return;
      if (!ok) { fail("Impossible de charger le module de connexion. Vérifiez le réseau."); return; }
      var peer = m.peer = new window.Peer();
      peer.on("open", function () {
        if (b !== m || m.conn) return;
        var conn = m.conn = peer.connect(PREFIX + code, { reliable: true, serialization: "json" });
        conn.on("open", function () { conn.send({ t: "join", key: key(), name: name }); });
        conn.on("data", function (msg) {
          if (b !== m || !msg || typeof msg !== "object") return;
          if (!joined) { joined = true; clearTimeout(m.timeout); }
          if (msg.t === "refused") { stop(); joinForm(code, "La partie est complète."); }
          else if (msg.t === "bye") { G.live = false; stop(); message("C'est fini !", "La partie a été fermée.", '<button class="btn big" data-do="home">Les jeux</button>'); }
          else guestReceive(msg);
        });
        conn.on("close", function () {
          if (b !== m) return;
          if (joined) join(code, name, 1); else fail("La connexion a été coupée.");
        });
      });
      peer.on("error", function (err) {
        if (b !== m || joined) return;
        fail(err.type === "peer-unavailable" ? "Aucune partie ouverte avec ce code."
          : err.type === "browser-incompatible" ? "Ce navigateur ne permet pas de jouer à plusieurs."
            : "Connexion impossible. Vérifiez le réseau.");
      });
    });
  }
  A.bluffRejoin = function () { join(b.code, b.name, 1); };

  function guestReceive(msg) {
    if (msg.t === "wait") { setWaiting(msg.names); return; }
    if (msg.t === "nope") { refuse(String(msg.why)); return; }
    if (["lobby", "write", "vote", "result", "end"].indexOf(msg.t) === -1) return;
    var v = b.last = msg, html;
    G.live = msg.t !== "end";
    if (msg.t === "lobby") {
      html = '<div class="stage">' + window.drawMascot("titi", "happy", "hautdeforme") + '<p class="over">Vous êtes</p><h1 class="category">' + esc(v.me) + '</h1><p class="lead">La partie va bientôt commencer.</p></div>' +
        '<ul class="chips center">' + v.teams.map(function (n) { return '<li><span>' + esc(n) + '</span></li>'; }).join("") + '</ul>';
    } else if (msg.t === "write") {
      html = questionHtml(v) + (v.lie === null ? lieForm(v) : '<div class="sent"><p class="over">Votre bluff est envoyé</p><p class="lead">« ' + esc(v.lie) + ' »</p></div>') + waitingHtml(v.waiting);
    } else if (msg.t === "vote") {
      html = questionHtml(v) + choicesHtml(v) + waitingHtml(v.waiting);
    } else if (msg.t === "result") {
      html = resultHtml(v) + '<p class="waiting">La suite arrive sur l\'écran principal…</p>';
      if (Number(v.gain)) G.sound.win();
    } else {
      html = endHtml(v) + '<p class="waiting">Restez ici si une autre partie se prépare.</p>';
    }
    G.show("bluff", html, esc(v.me));
  }

  G.routes.bluff = function (code) { if (code) joinForm(code.toUpperCase().slice(0, 5)); else host(); };
  G.routes.rejoindre = function () { joinForm(""); };
})();

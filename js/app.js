/* QuizTiti — fiches question/réponse, quiz (QCM) et énigmes à indices progressifs,
   avec une séance du jour, une série à ne pas casser et des parcours (6e, 5e, 4e, brevet, informatique, philosophie, biais cognitifs, vietnamien, tennis, foot, vin).
   Application 100 % statique : les données vivent dans le localStorage. */

(function () {
  "use strict";

  // Plusieurs enfants peuvent partager un appareil : chaque profil a ses propres clés.
  // Le premier n'a pas de suffixe, pour garder les données d'avant les profils.
  var PROFILES_KEY = "quiztiti.profiles";
  var ACTIVE_KEY = "quiztiti.active-profile";
  var profiles = readJson(PROFILES_KEY) || [{ id: "", name: "" }];
  var activeProfile = localStorage.getItem(ACTIVE_KEY) || "";
  if (!profiles.some(function (p) { return p.id === activeProfile; })) activeProfile = "";
  var KEY_SUFFIX = activeProfile ? "." + activeProfile : "";

  var STORAGE_KEY = "quiztiti.decks.v1" + KEY_SUFFIX;
  var PROGRESS_KEY = "quiztiti.progress.v1" + KEY_SUFFIX;
  var EXPORT_FORMAT = "quiztiti-deck";
  var BACKUP_FORMAT = "quiztiti-sauvegarde";
  var EXPORT_VERSION = 1;

  var appEl = document.getElementById("app");
  var fileInput = document.getElementById("import-file");

  var decks = readJson(STORAGE_KEY);
  var progress = null; // série, jokers, parcours (chargé plus bas)
  var session = null; // session d'étude ou d'énigmes en cours
  var viewArgs = []; // ce qu'elle montre : de quoi l'afficher à nouveau (voir enter)
  var trail = [];    // écrans traversés depuis l'accueil (voir track)
  var moving = false; // l'historique du navigateur est en train de rejoindre le chemin
  var view = "today"; // vue affichée, pour savoir quoi rafraîchir ("home" = la liste des paquets)
  var examples = null; // manifeste des paquets d'exemple, chargé en arrière-plan

  /* ---------------- Persistance ---------------- */

  function readJson(key) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* stockage corrompu : on repart de zéro */ }
    return null;
  }

  function save() {
    decks.forEach(keepGrowth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* ---------------- Paquet de démonstration ---------------- */

  function demoDeck() {
    return {
      id: uid(),
      name: "Découverte de QuizTiti",
      description: "Un petit paquet d'exemple : des fiches classiques et des énigmes.",
      cards: [
        { id: uid(), type: "classic", question: "Quelle est la capitale de l'Australie ?", answer: "Canberra" },
        { id: uid(), type: "classic", question: "En quelle année a eu lieu la Révolution française ?", answer: "1789" },
        { id: uid(), type: "classic", question: "Combien de côtés a un hexagone ?", answer: "Six" },
        {
          id: uid(), type: "riddle", answer: "Volcan",
          clues: [
            "Je suis une montagne, mais pas comme les autres.",
            "Je peux dormir pendant des siècles.",
            "Quand je me réveille, tout le monde s'enfuit.",
            "Je crache de la fumée et des cendres.",
            "De la lave coule de mon sommet."
          ]
        },
        {
          id: uid(), type: "riddle", answer: "Miroir",
          clues: [
            "Je n'ai pas de visage, mais j'en montre beaucoup.",
            "Je répète tout sans jamais parler.",
            "On me consulte chaque matin.",
            "Me briser porterait malheur, dit-on.",
            "Je vous renvoie votre image."
          ]
        }
      ]
    };
  }

  if (!decks) {
    decks = [demoDeck()];
    save();
  }

  /* ---------------- Utilitaires ---------------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function findDeck(id) {
    for (var i = 0; i < decks.length; i++) if (decks[i].id === id) return decks[i];
    return null;
  }

  function findCard(deck, cardId) {
    for (var i = 0; i < deck.cards.length; i++) if (deck.cards[i].id === cardId) return deck.cards[i];
    return null;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Normalise une réponse : minuscules, sans accents, espaces/tirets réduits.
  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[\s\-'\u2019_.]+/g, " ")
      .trim();
  }

  function cardsOfType(deck, type) {
    return deck.cards.filter(function (c) { return c.type === type; });
  }

  // Une vue où l'on peut revenir : son nom, puis de quoi l'afficher à nouveau.
  function enter(name) {
    view = name;
    viewArgs = [].slice.call(arguments, 1);
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, Math.max(2600, msg.length * 60));
  }

  function plural(n, word) {
    return n.toLocaleString("fr-FR") + " " + word + (n > 1 ? "s" : ""); // 13 490 points
  }

  /* ---------------- Révision espacée (Leitner) ---------------- */

  // Intervalle (en jours) associé à chaque boîte : une fiche réussie monte de
  // boîte et réapparaît de moins en moins souvent ; une fiche ratée revient vite.
  var LEITNER_DAYS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
  var LEITNER_MAX_BOX = 5;

  function dateStr(d) {
    var m = String(d.getMonth() + 1), day = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  function todayStr() {
    var d = new Date(); d.setHours(0, 0, 0, 0);
    return dateStr(d);
  }

  function addDays(str, n) {
    var p = str.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + n);
    return dateStr(d);
  }

  function daysBetween(fromStr, toStr) {
    var a = fromStr.split("-"), b = toStr.split("-");
    var da = new Date(+a[0], +a[1] - 1, +a[2]), db = new Date(+b[0], +b[1] - 1, +b[2]);
    return Math.round((db - da) / 86400000);
  }

  function isLeitner(deck) {
    return !!deck && deck.srsMode === "leitner";
  }

  // Dote chaque fiche classique d'un état Leitner (boîte 1, à réviser aujourd'hui).
  function ensureSrs(deck) {
    var today = todayStr();
    deck.cards.forEach(function (c) {
      if (c.type === "classic" && !c.srs) c.srs = { box: 1, due: today };
    });
  }

  function dueCards(deck) {
    if (!isLeitner(deck)) return [];
    ensureSrs(deck);
    var today = todayStr();
    return deck.cards.filter(function (c) {
      return c.type === "classic" && c.srs && c.srs.due <= today;
    });
  }

  // Dans un paquet de parcours, les fiches jamais vues arrivent par la séance du jour :
  // on ne les compte pas comme des révisions en retard.
  function dueCount(deck) {
    return dueCards(deck).filter(function (c) { return isSeen(c) || !inPath(deck); }).length;
  }

  function totalDue() {
    return decks.reduce(function (n, d) { return n + (isLeitner(d) ? dueCount(d) : 0); }, 0);
  }

  // Applique le résultat d'une révision : réussite → boîte suivante ; échec → boîte 1.
  // helped : réussie avec un coup de pouce, la fiche reste dans sa boîte.
  function applyLeitner(card, known, helped) {
    if (!card.srs) card.srs = { box: 1, due: todayStr() };
    card.srs.box = !known ? 1 : helped ? card.srs.box : Math.min(card.srs.box + 1, LEITNER_MAX_BOX);
    card.srs.due = addDays(todayStr(), LEITNER_DAYS[card.srs.box]);
    card.srs.n = (card.srs.n || 0) + 1; // nombre de révisions : 0 = fiche jamais vue
  }

  function boxDistribution(deck) {
    var dist = [0, 0, 0, 0, 0]; // boîtes 1 à 5
    deck.cards.forEach(function (c) {
      if (c.type === "classic" && c.srs) dist[c.srs.box - 1]++;
    });
    return dist;
  }

  // Date d'échéance la plus proche parmi les fiches non encore dues (pour l'accueil).
  function nextDueStr(deck) {
    var today = todayStr(), best = null;
    deck.cards.forEach(function (c) {
      if (c.type === "classic" && c.srs && c.srs.due > today) {
        if (!best || c.srs.due < best) best = c.srs.due;
      }
    });
    return best;
  }

  function humanDelay(fromStr, toStr) {
    var n = daysBetween(fromStr, toStr);
    if (n <= 0) return "aujourd'hui";
    if (n === 1) return "demain";
    return "dans " + n + " jours";
  }

  /* ---------------- Rappels ---------------- */

  // Un petit service (rappels/worker.js) réveille l'appareil à l'heure choisie ; le
  // service worker affiche alors un message de Titi (js/rappels.js), appli fermée.
  var REMINDER_URL = "https://quiztiti-rappels.quiztiti.workers.dev";
  var REMINDER_KEY = "quiztiti.rappels"; // { hour, synced, done } ; absent = pas de rappel
  var REMINDER_HOURS = [17, 18, 19];

  function reminderSettings() {
    return readJson(REMINDER_KEY);
  }

  function saveReminderSettings(set) {
    if (set) localStorage.setItem(REMINDER_KEY, JSON.stringify(set)); else localStorage.removeItem(REMINDER_KEY);
  }

  // Sur iPhone, seulement dans l'appli installée sur l'écran d'accueil.
  function remindersSupported() {
    return !!REMINDER_URL && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  }

  function remindersOn() {
    return remindersSupported() && Notification.permission === "granted" && !!reminderSettings();
  }

  function pushSubscription() {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); });
  }

  function callReminders(action, data) {
    return pushSubscription().then(function (sub) {
      if (!sub) throw new Error("appareil non inscrit");
      data.endpoint = sub.endpoint;
      // Texte simple : évite une demande préalable du navigateur (CORS).
      return fetch(REMINDER_URL + "/" + action, { method: "POST", body: JSON.stringify(data), keepalive: true });
    }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); });
  }

  // Inscrit l'appareil auprès du service, avec l'heure choisie.
  function registerReminders(hour) {
    return callReminders("subscribe", { hour: hour, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }).then(function () {
      var set = reminderSettings() || {};
      set.hour = hour;
      set.synced = todayStr();
      saveReminderSettings(set);
    });
  }

  function subscribePush() {
    return Promise.all([
      navigator.serviceWorker.ready,
      fetch(REMINDER_URL + "/key").then(function (r) { return r.json(); })
    ]).then(function (got) {
      var push = got[0].pushManager, options = { userVisibleOnly: true, applicationServerKey: got[1].key };
      return push.subscribe(options).catch(function () {
        // Ancienne inscription faite avec une autre clé : on repart de zéro.
        return push.getSubscription().then(function (old) {
          if (!old) throw new Error("inscription refusée");
          return old.unsubscribe().then(function () { return push.subscribe(options); });
        });
      });
    });
  }

  function refreshReminderView() {
    if (view === "me") renderMe(); else if (view === "daily-end") renderToday();
  }

  // La demande d'autorisation doit partir directement du geste de l'utilisateur.
  function enableReminders(hour) {
    var ask = Notification.permission === "granted" ? Promise.resolve("granted") : Notification.requestPermission();
    ask.then(function (answer) {
      if (answer !== "granted") { toast("Pas de souci, Titi se tait."); refreshReminderView(); return; }
      return (remindersOn() ? Promise.resolve() : subscribePush()).then(function () { return registerReminders(hour); }).then(function () {
        saveReminderState();
        toast("C'est noté : Titi te prévient à " + hour + " h.");
        refreshReminderView();
      });
    }).catch(function () { toast("Impossible d'activer les rappels. Vérifie ta connexion."); });
  }

  function disableReminders() {
    // Même hors-ligne : sans inscription, plus rien n'arrive et le service l'oubliera.
    callReminders("unsubscribe", {}).catch(function () {}).then(pushSubscription).then(function (sub) {
      if (sub) return sub.unsubscribe();
    }).catch(function () {}).then(function () {
      saveReminderSettings(null);
      toast("Rappels coupés.");
      refreshReminderView();
    });
  }

  function testReminder() {
    callReminders("test", {}).then(function () { toast("Envoyé ! Il arrive dans quelques secondes."); })
      .catch(function () { toast("L'essai n'est pas parti. Réessaie dans un instant."); });
  }

  // Dépose l'état de chaque joueur pour le service worker, et prévient le service
  // quand tout le monde a fini : il n'enverra pas de rappel ce jour-là.
  var savedState = "";
  function saveReminderState() {
    if (!remindersOn() || !window.caches) return;
    var players = profiles.map(function (p) {
      var prog = p.id === activeProfile ? progress
        : sanitizeProgress(readJson("quiztiti.progress.v1" + (p.id ? "." + p.id : "")));
      var ids = lightingPaths(prog), goals = [];
      ids.forEach(function (id) { goals.push(pathById(id, prog).exam, pathById(id, prog).goal); });
      return {
        name: p.name, path: ids[0] || "", theme: themeId(ids[0], prog), streak: streak(prog), last: lastActiveDay(prog), freezes: prog.freezes,
        goals: goals.filter(function (g) { return g && g.start; }).map(function (g) { return { name: g.name, start: g.start }; })
      };
    }).filter(function (p) { return p.path || p.last; });
    var today = todayStr(), json = JSON.stringify(players), set = reminderSettings();
    if (json !== savedState) {
      savedState = json;
      caches.open("quiztiti-etat").then(function (c) {
        return c.put("./etat.json", new Response(json, { headers: { "Content-Type": "application/json" } }));
      }).catch(function () { savedState = ""; });
    }
    if (set.done !== today && players.length && players.every(function (p) { return p.last === today; })) {
      callReminders("done", { date: today }).then(function () {
        var now = reminderSettings();
        if (now) { now.done = today; saveReminderSettings(now); }
      }).catch(function () { /* hors-ligne : au pire, un rappel de trop */ });
    }
  }

  // Une fois par jour, à l'ouverture : l'adresse de l'appareil peut changer.
  function syncReminders() {
    if (!remindersOn()) return;
    saveReminderState();
    var set = reminderSettings();
    if (set.synced === todayStr()) return;
    pushSubscription().then(function (sub) { return sub || subscribePush(); })
      .then(function () { return registerReminders(set.hour); }).catch(function () { /* on réessaiera */ });
  }

  function remindersHtml() {
    if (!REMINDER_URL || (!remindersSupported() && !isIos())) return "";
    var html = '<section class="card"><h2>Les rappels de Titi</h2>', set = remindersOn() ? reminderSettings() : null;
    if (!remindersSupported()) {
      return html + '<p>Sur iPhone, les rappels marchent seulement dans l\'appli installée sur l\'écran d\'accueil.</p></section>';
    }
    if (Notification.permission === "denied") {
      return html + '<p>Les notifications de QuizTiti sont bloquées. Autorise-les dans les réglages de l\'appareil, puis reviens ici.</p></section>';
    }
    html += '<p>' + (set ? "Titi te prévient à " + set.hour + " h si la séance du jour n'est pas faite, et une dernière fois à 20 h."
      : "À quelle heure Titi te prévient ? Si la séance est déjà faite, il se tait.") + '</p><div class="row mt">';
    REMINDER_HOURS.forEach(function (h) {
      html += '<button class="btn' + (set && set.hour === h ? " primary" : "") + '" onclick="App.enableReminders(' + h + ')">' + h + ' h</button>';
    });
    html += '</div>';
    if (set) {
      html += '<div class="row mt"><button class="btn" onclick="App.testReminder()">Envoyer un essai</button>' +
        '<button class="btn" onclick="App.disableReminders()">Couper les rappels</button></div>';
    }
    return html + '<p class="hint">Le service de rappels garde l\'adresse de notification de l\'appareil, l\'heure choisie, le fuseau horaire et le dernier jour fait. Ni prénom, ni résultats.</p></section>';
  }

  /* ---------------- « Explique-moi mieux » et aide d'une IA ---------------- */

  // prefill : la question tient dans le lien. Sinon il faut la coller. Dans les deux cas elle est copiée.
  // adult : réservée aux adultes, on le demande avant de l'allumer.
  var AIS = {
    chatgpt: { name: "ChatGPT", url: "https://chatgpt.com/?q=", prefill: true },
    gemini: { name: "Gemini", url: "https://gemini.google.com/app" },
    claude: { name: "Claude", url: "https://claude.ai/new?q=", prefill: true, adult: true }
  };
  var details = {}; // explications détaillées des parcours suivis, par question (dossier explications/)
  var detailsAsked = {};

  function loadDetails() {
    if (!window.fetch) return;
    // Un parcours créé profite des explications des paquets fournis qu'il reprend.
    var ids = Object.keys(window.PATHS).filter(function (id) {
      var names = chaptersOf(window.PATHS[id]).map(function (c) { return c.deck; });
      return progress.paths.some(function (p) {
        return p === id || (pathById(p).custom && chaptersOf(pathById(p)).some(function (c) { return names.indexOf(c.deck) !== -1; }));
      });
    });
    ids.forEach(function (id) {
      if (detailsAsked[id]) return;
      detailsAsked[id] = true;
      fetch("explications/" + id + ".json").then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).then(function (data) {
        Object.keys(data).forEach(function (question) { details[question] = data[question]; });
      }).catch(function () {
        detailsAsked[id] = false; // on réessaiera au prochain passage par l'accueil
      });
    });
  }

  /* Écouter une réponse : say, sur une fiche, dit quoi lire et dans quelle langue. C'est la voix de
     l'appareil qui parle ; s'il n'en a pas pour cette langue, le bouton n'apparaît pas. */
  function voiceFor(lang) {
    return (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(function (v) {
      return v.lang.toLowerCase().split(/[-_]/)[0] === lang;
    })[0];
  }
  voiceFor(""); // la liste des voix se charge en arrière-plan, à la première demande

  function listenHtml(card) {
    if (!card.say || !voiceFor(card.say.lang)) return "";
    return '<button class="btn small listen" data-lang="' + esc(card.say.lang) + '" data-text="' + esc(card.say.text) + '" onclick="App.listen(this)">🔊 Écouter<span class="sr-only"> la prononciation</span></button>';
  }

  function listen(button) {
    var voice = voiceFor(button.getAttribute("data-lang"));
    if (!voice) return;
    var speech = new SpeechSynthesisUtterance(button.getAttribute("data-text"));
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.8; // un peu lent : on apprend
    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
  }

  // Sous une correction. picked : la réponse choisie, ou null si l'élève ne savait pas.
  function helpHtml(card, picked) {
    var d = details.hasOwnProperty(card.question) ? details[card.question] : null;
    if (!d) return listenHtml(card) + aiHtml(card, picked);
    var part = function (title, text) {
      return text ? '<h3>' + title + '</h3><p>' + escFr(text) + '</p>' : "";
    };
    return listenHtml(card) + '<details class="more"><summary>Explique-moi mieux</summary><div class="more-body">' +
      part("Comprendre", d.comprendre) + part("Par exemple", d.exemple) + part("Pour retenir", d.retenir) + part("Le piège", d.piege) +
      '<small class="ai-note">Écrit avec une IA : une erreur est possible. Un doute ? Vérifie.</small>' +
      aiHtml(card, picked) + '</div></details>';
  }

  // Comment l'élève se présente : selon le parcours fourni qui contient cette fiche. Le nom
  // d'un parcours créé n'est jamais transmis : il peut contenir un prénom.
  function introFor(card) {
    var own = progress.paths.map(function (id) { return pathById(id); }).filter(function (path) {
      return chaptersOf(path).some(function (c) { var deck = chapterDeck(c); return !!deck && deck.cards.indexOf(card) !== -1; });
    });
    var path = own.filter(function (p) { return p.intro; })[0] || (own.length ? null : currentPath());
    return (path && path.intro) || "Je révise mon cours.";
  }

  // Ni prénom ni résultats : seulement la classe, la question et les réponses.
  function aiPrompt(card, picked) {
    return introFor(card) +
      " Question : « " + card.question + " »" +
      (picked === null ? " Je ne savais pas répondre." : picked !== card.answer ? " J'ai répondu : « " + picked + " »." : "") +
      " La bonne réponse est : « " + card.answer + " »." +
      " Explique-moi pourquoi, simplement et en moins de 150 mots, avec un exemple." +
      " Ensuite, pose-moi une question du même genre et attends ma réponse avant de me corriger.";
  }

  function aiHtml(card, picked) {
    if (!progress.ais.length) return "";
    var text = aiPrompt(card, picked);
    var html = '<div class="ask-ai" data-prompt="' + esc(text) + '"><strong>Demander à une IA</strong><div class="row">';
    progress.ais.forEach(function (id) {
      var ai = AIS[id];
      html += '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + esc(ai.url + (ai.prefill ? encodeURIComponent(text) : "")) +
        '" onclick="App.copyPrompt(this)">' + ai.name + '</a>';
    });
    return html + '</div><small>Ta question est aussi copiée : si elle n\'apparaît pas, colle-la. Une IA peut se tromper, compare avec ton cours.</small></div>';
  }

  // Le lien s'ouvre tout seul ; ici on copie seulement la question.
  function copyPrompt(link) {
    var box = link.closest(".ask-ai"), text = box.getAttribute("data-prompt");
    var byHand = function () { box.querySelector("small").textContent = "La copie n'a pas marché. Sélectionne ce texte et copie-le : " + text; };
    if (!navigator.clipboard) { byHand(); return; }
    navigator.clipboard.writeText(text).catch(byHand);
  }

  function aiSettingsHtml() {
    var html = '<section class="card"><h2>Demander à une IA</h2>' +
      '<p>Après une réponse, un bouton peut ouvrir une IA avec la question déjà prête, pour aller plus loin. Allume celles que ce profil peut utiliser : pour un enfant, c\'est à un parent de choisir.</p><div class="row mt">';
    Object.keys(AIS).forEach(function (id) {
      var on = progress.ais.indexOf(id) !== -1;
      html += '<button class="btn' + (on ? " primary" : "") + '" aria-pressed="' + on + '" onclick="App.toggleAi(\'' + id + '\')">' + AIS[id].name + (on ? " : allumé" : " : éteint") + '</button>';
    });
    return html + '</div><p class="hint">ChatGPT demande d\'avoir 13 ans et l\'accord d\'un parent. Gemini demande sans doute 15 ans en France, ou un compte enfant autorisé avec Family Link. Claude est réservé aux adultes. ' +
      'QuizTiti transmet la classe, la question et les réponses, jamais le prénom ni les résultats.</p></section>';
  }

  // Les contenus fournis sont en grande partie écrits avec une IA. C'est dit ici en entier, et
  // en une ligne dans le pied de page (index.html) et sous « Explique-moi mieux » (helpHtml).
  function sourcesHtml() {
    return '<section class="card"><h2>D\'où viennent les fiches ?</h2>' +
      '<p>Les parcours, les fiches et les explications fournis avec QuizTiti sont en grande partie écrits avec une IA. Il peut y rester des erreurs. Si ton cours ou ton prof dit autre chose, fais-leur confiance.</p>' +
      '<p class="hint">Tu as trouvé une erreur ? Tu peux corriger la fiche sur cet appareil : onglet « Fiches », ouvre le paquet, puis touche le crayon.</p></section>';
  }

  // Pour une IA ou un parcours réservé aux adultes.
  function confirmAdult(name) {
    return confirm(name + " est réservé aux personnes de 18 ans et plus. Ce profil est-il celui d'un adulte ?");
  }

  function toggleAi(id) {
    var on = progress.ais.indexOf(id) !== -1, y = window.scrollY;
    if (!on && AIS[id].adult && !confirmAdult(AIS[id].name)) return;
    progress.ais = Object.keys(AIS).filter(function (k) { return k === id ? !on : progress.ais.indexOf(k) !== -1; });
    saveProgress();
    renderMe();
    window.scrollTo(0, y);
  }

  /* ---------------- Export / Import ---------------- */

  function downloadJson(filename, data) {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function slugify(name) {
    return normalize(name).replace(/ /g, "-").replace(/[^a-z0-9\-]/g, "") || "paquet";
  }

  function exportDeck(deckId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    downloadJson("quiztiti-" + slugify(deck.name) + ".json", {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      decks: [deck]
    });
    toast("Paquet « " + deck.name + " » exporté.");
  }

  function exportAll() {
    if (!decks.length) { toast("Aucun paquet à exporter."); return; }
    downloadJson("quiztiti-tous-les-paquets.json", {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      decks: decks
    });
    toast(plural(decks.length, "paquet") + " exporté" + (decks.length > 1 ? "s" : "") + ".");
  }

  function askImport() {
    fileInput.value = "";
    fileInput.click();
  }

  fileInput.addEventListener("change", function () {
    var file = fileInput.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        importData(JSON.parse(reader.result));
      } catch (e) {
        toast("Fichier illisible : ce n'est pas un JSON valide.");
      }
    };
    reader.readAsText(file);
  });

  function importData(data) {
    if (data && data.format === BACKUP_FORMAT) { restoreBackup(data); return; }
    if (data && data.format === PATH_FORMAT) { receivePath(data); return; }
    // Accepte : le format QuizTiti, un paquet seul, ou un tableau de paquets.
    var list;
    if (data && data.format === EXPORT_FORMAT && Array.isArray(data.decks)) list = data.decks;
    else if (Array.isArray(data)) list = data;
    else if (data && Array.isArray(data.cards)) list = [data];
    else { toast("Format non reconnu : il faut un export QuizTiti."); return; }

    var imported = 0, cardsCount = 0;
    list.forEach(function (raw) {
      var deck = sanitizeDeck(raw);
      if (!deck) return;
      // Nouveaux identifiants pour éviter toute collision avec l'existant.
      deck.id = uid();
      deck.cards.forEach(function (c) { c.id = uid(); });
      if (findDeckByName(deck.name)) deck.name += " (importé)";
      decks.push(deck);
      imported++;
      cardsCount += deck.cards.length;
    });

    if (!imported) { toast("Aucun paquet valide dans ce fichier."); return; }
    save();
    toast(plural(imported, "paquet") + " importé" + (imported > 1 ? "s" : "") + " (" + plural(cardsCount, "fiche") + ").");
    renderHome();
  }

  function findDeckByName(name) {
    for (var i = 0; i < decks.length; i++) if (decks[i].name === name) return decks[i];
    return null;
  }

  // Nettoie les mauvaises réponses d'un QCM : ni vides, ni doublons, ni la bonne réponse.
  function cleanWrong(list, answer) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (w) {
      var t = String(w == null ? "" : w).trim();
      if (t && t !== answer && out.indexOf(t) === -1) out.push(t);
    });
    return out;
  }

  function sanitizeDeck(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.name !== "string") return null;
    var cards = Array.isArray(raw.cards) ? raw.cards : [];
    var clean = [];
    cards.forEach(function (c) {
      if (!c || typeof c !== "object") return;
      if (c.type === "riddle") {
        var clues = Array.isArray(c.clues)
          ? c.clues.map(String).filter(function (x) { return x.trim(); })
          : [];
        if (clues.length && typeof c.answer === "string" && c.answer.trim()) {
          clean.push({ id: uid(), type: "riddle", answer: c.answer.trim(), clues: clues });
        }
      } else {
        if (typeof c.question === "string" && c.question.trim() &&
            typeof c.answer === "string" && c.answer.trim()) {
          var card = { id: uid(), type: "classic", question: c.question.trim(), answer: c.answer.trim() };
          // Champs facultatifs du mode quiz.
          var wrong = cleanWrong(c.wrong, card.answer);
          if (wrong.length) card.wrong = wrong;
          if (typeof c.hint === "string" && c.hint.trim()) card.hint = c.hint.trim();
          if (typeof c.explanation === "string" && c.explanation.trim()) card.explanation = c.explanation.trim();
          // Autres façons d'écrire la réponse : la fiche peut se taper (voir saisie.js).
          if (Array.isArray(c.accept)) card.accept = c.accept.map(function (a) { return String(a).trim(); }).filter(Boolean);
          if (c.say && typeof c.say.lang === "string" && typeof c.say.text === "string") card.say = { lang: c.say.lang, text: c.say.text }; // voir listenHtml
          if (typeof c.sig === "string") card.sig = c.sig; // voir cardSig
          // Conserve la progression Leitner si le fichier importé en contient.
          if (c.srs && typeof c.srs === "object" &&
              typeof c.srs.box === "number" && typeof c.srs.due === "string") {
            card.srs = { box: Math.min(Math.max(Math.round(c.srs.box), 1), LEITNER_MAX_BOX), due: c.srs.due };
            if (typeof c.srs.n === "number" && c.srs.n > 0) card.srs.n = c.srs.n;
          }
          clean.push(card);
        }
      }
    });
    var deck = {
      id: uid(),
      name: raw.name.trim() || "Paquet importé",
      description: typeof raw.description === "string" ? raw.description.trim() : "",
      srsMode: raw.srsMode === "leitner" ? "leitner" : "none",
      cards: clean
    };
    if (typeof raw.ref === "string") deck.ref = raw.ref; // chapitre de parcours
    if (typeof raw.key === "string") deck.key = raw.key;
    if (raw.since > 0) deck.since = Math.round(raw.since); // voir applyFixes
    if (raw.grown > 0) deck.grown = Math.min(Math.round(raw.grown) || 0, MAX_GROWTH);
    return deck;
  }

  /* ---------------- Vue : liste des paquets ---------------- */

  function renderHome() {
    session = null;
    enter("home");
    var html = '<div class="row spread">' +
      '<div><h1>Mes fiches</h1><p class="subtitle">Elles sont rangées par paquets. Ouvre un paquet pour réviser ou jouer.</p></div>' +
      '<div class="row">' +
      '<button class="btn primary" onclick="App.newDeck()">+ Nouveau paquet</button>' +
      '<button class="btn" onclick="App.showJoin()">🎮 Rejoindre un Titi-tac</button>' +
      '<button class="btn" onclick="App.askImport()">📥 Importer</button>' +
      '<button class="btn" onclick="App.exportAll()">📤 Tout exporter</button>' +
      '</div></div>';

    // Bannière de révision : nombre total de fiches dues.
    var total = totalDue();
    var hasLeitner = decks.some(isLeitner);
    if (hasLeitner || total > 0) {
      html += '<div class="banner">' +
        '<div class="banner-text">' +
        (total > 0
          ? '📌 <strong>' + plural(total, "fiche") + '</strong> à réviser aujourd\'hui.'
          : '✅ Tout est à jour : rien à réviser aujourd\'hui, bravo !') +
        '</div></div>';
    }

    if (!decks.length) {
      html += '<div class="empty"><div class="empty-mascot">' + window.drawMascot("titi", "sulky", progress.hat) + '</div>' +
        '<p>Aucun paquet pour le moment.<br>Crée-en un ou importe un fichier JSON.</p></div>';
    } else {
      html += '<div class="deck-grid">';
      decks.forEach(function (d) {
        var nClassic = cardsOfType(d, "classic").length;
        var nRiddle = cardsOfType(d, "riddle").length;
        var due = isLeitner(d) ? dueCount(d) : 0;
        html += '<div class="deck-card">' +
          '<h3><button onclick="App.openDeck(\'' + d.id + '\')">' + escFr(d.name) + '</button></h3>' +
          '<p class="desc">' + escFr(d.description) + '</p>' +
          '<div class="row">' +
          (nClassic ? '<span class="badge classic">' + plural(nClassic, "fiche") + '</span>' : '') +
          (nRiddle ? '<span class="badge riddle">' + plural(nRiddle, "énigme") + '</span>' : '') +
          (!d.cards.length ? '<span class="badge classic">vide</span>' : '') +
          (isLeitner(d)
            ? (due > 0
                ? '<span class="badge due">' + due + ' à réviser</span>'
                : (nClassic && (d.cards.some(isSeen) || !inPath(d)) ? '<span class="badge ok">à jour ✓</span>' : ''))
            : '') +
          '</div></div>';
      });
      html += '</div>';
    }

    if (examples && examples.length) {
      html += '<h2 style="margin-top:40px">📚 Paquets fournis</h2>' +
        '<p class="subtitle">Touche un paquet pour l\'ajouter aux tiens, puis modifie-le comme tu veux.</p>' +
        '<div class="deck-grid">';
      examples.forEach(function (ex, i) {
        html += '<div class="deck-card">' +
          '<h3><button onclick="App.importExample(' + i + ')">' + escFr(ex.name) + '</button></h3>' +
          '<p class="desc">' + escFr(ex.description || "") + '</p>' +
          '<div class="row">' +
          '<span class="badge riddle">' + esc(ex.badge || "exemple") + '</span>' +
          '<span class="badge classic">+ Ajouter</span>' +
          '</div></div>';
      });
      html += '</div>';
    }

    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function importExample(idx) {
    var ex = examples && examples[idx];
    if (!ex) return;
    fetch("exemples/" + ex.file)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(importData)
      .catch(function () { toast("Impossible de charger ce paquet d'exemple."); });
  }

  /* ---------------- Vue : formulaire de paquet ---------------- */

  function renderDeckForm(deckId) {
    view = "deck-form";
    var deck = deckId ? findDeck(deckId) : null;
    var mode = deck && deck.srsMode === "leitner" ? "leitner" : "none";
    appEl.innerHTML =
      '<h1>' + (deck ? "Modifier le paquet" : "Nouveau paquet") + '</h1>' +
      '<div class="card mt">' +
      '<label for="deck-name">Nom du paquet</label>' +
      '<input type="text" id="deck-name" value="' + esc(deck ? deck.name : "") + '" placeholder="Ex. : Histoire de France">' +
      '<label for="deck-desc">Description (facultatif)</label>' +
      '<input type="text" id="deck-desc" value="' + esc(deck ? deck.description : "") + '" placeholder="Ex. : Dates et personnages clés">' +
      '<label for="deck-srs">Mode de révision</label>' +
      '<select id="deck-srs">' +
      '<option value="none"' + (mode === "none" ? " selected" : "") + '>Révision libre (pas d\'espacement)</option>' +
      '<option value="leitner"' + (mode === "leitner" ? " selected" : "") + '>Révision espacée — méthode de Leitner</option>' +
      '</select>' +
      '<p class="hint">En mode Leitner, une fiche réussie réapparaît de plus en plus tard (1, 2, 4, 8 puis 16 jours) ; une fiche ratée revient dès le lendemain. L\'onglet « Fiches » indique alors les fiches « à réviser ».</p>' +
      '<div class="row mt">' +
      '<button class="btn primary" onclick="App.saveDeck(' + (deck ? "'" + deck.id + "'" : "null") + ')">💾 Enregistrer</button>' +
      '<button class="btn ghost" onclick="' + (deck ? "App.openDeck('" + deck.id + "')" : "App.openDecks()") + '">Annuler</button>' +
      '</div></div>';
    document.getElementById("deck-name").focus();
  }

  function saveDeck(deckId) {
    var name = document.getElementById("deck-name").value.trim();
    var desc = document.getElementById("deck-desc").value.trim();
    var mode = document.getElementById("deck-srs").value === "leitner" ? "leitner" : "none";
    if (!name) { toast("Donne un nom au paquet."); return; }
    if (deckId) {
      var deck = findDeck(deckId);
      deck.name = name;
      deck.description = desc;
      deck.srsMode = mode;
      if (mode === "leitner") ensureSrs(deck);
      save();
      cleanCustomPaths();
      saveProgress();
      renderDeck(deckId);
    } else {
      var d = { id: uid(), name: name, description: desc, srsMode: mode, cards: [] };
      decks.push(d);
      save();
      renderDeck(d.id);
    }
  }

  function deleteDeck(deckId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    // Un paquet perso quitte les parcours créés ; un paquet fourni y sera remis au besoin.
    var leaves = Object.keys(progress.custom).map(function (id) { return progress.custom[id]; }).filter(function (path) {
      return chaptersOf(path).some(function (c) { return !c.file && chapterDeck(c) === deck; });
    }).map(function (path) { return "« " + path.name + " »"; }).join(" et ");
    if (!confirm("Supprimer le paquet « " + deck.name + " » et ses " + deck.cards.length + " fiches ?" + (leaves ? "\n\nIl sera aussi retiré du parcours " + leaves + "." : ""))) return;
    decks = decks.filter(function (d) { return d.id !== deckId; });
    save();
    cleanCustomPaths();
    saveProgress();
    toast("Paquet supprimé.");
    renderHome();
  }

  /* ---------------- Vue : détail d'un paquet ---------------- */

  function renderDeck(deckId) {
    var deck = findDeck(deckId);
    if (!deck) { renderHome(); return; }
    session = null;
    enter("deck", deckId);

    var classics = cardsOfType(deck, "classic");
    var riddles = cardsOfType(deck, "riddle");

    var leitner = isLeitner(deck);
    var due = leitner ? dueCards(deck).length : 0;

    // Ouvert depuis un chapitre du parcours : le bouton du haut y ramène.
    var fromAt = trail.filter(function (p) { return p.key === "chapter"; }).map(function (p) { return p.args; })[0];
    var from = fromAt && findSubject(fromAt[0]);
    var html =
      (from ? '<button class="btn ghost small" onclick="App.back()">← ' + esc(from.chapters[fromAt[1]].name) + '</button>'
        : '<button class="btn ghost small" onclick="App.openDecks()">← Mes fiches</button>') +
      '<h1 class="mt">' + esc(deck.name) + '</h1>' +
      (deck.description ? '<p class="subtitle">' + escFr(deck.description) + '</p>' : '');

    // Réviser ou jouer : seulement ce qui marche avec les fiches du paquet, le plus utile en premier.
    var nQuiz = quizCards(deck).length;
    var nTac = Math.min(titiTacCards(deck).length, TITITAC_MAX);
    var plays = [];
    if (leitner && due) plays.push(["startStudy", "🎓 Réviser (" + due + ")"]);
    if (leitner && classics.length > due) plays.push(["studyAhead", due ? "⏩ Tout réviser (" + classics.length + ")" : "⏩ Réviser en avance (" + classics.length + ")"]);
    if (!leitner && classics.length) plays.push(["startStudy", "🎓 Réviser (" + classics.length + ")"]);
    if (nQuiz) plays.push(["startQuiz", "🎯 Quiz (" + nQuiz + ")"]);
    if (riddles.length) plays.push(["startRiddles", "🕵️ Énigmes (" + riddles.length + ")"]);
    if (nTac) plays.push(["startTitiTac", "🎮 Titi-tac en solo"], ["hostTitiTac", "👥 Titi-tac à plusieurs"]);
    if (plays.length) html += '<div class="row mt">' + plays.map(function (play, i) {
      return '<button class="btn' + (i ? '' : ' primary') + '" onclick="App.' + play[0] + '(\'' + deck.id + '\')">' + play[1] + '</button>';
    }).join("") + '</div>';
    if (nTac) html += '<p class="hint">Titi-tac, c\'est le quiz contre la montre : plus tu réponds vite, plus tu marques de points.</p>';
    if (classics.length && !nQuiz) html += '<p class="hint">Pour débloquer le quiz, ajoute des mauvaises réponses à tes fiches.</p>';

    // Récapitulatif Leitner : répartition des fiches dans les boîtes.
    if (leitner && classics.length) {
      var dist = boxDistribution(deck);
      var next = nextDueStr(deck);
      html += '<div class="card mt srs-panel">' +
        '<div class="row spread"><strong>📦 Révision espacée (Leitner)</strong>' +
        (due ? '<span class="badge due">' + due + ' à réviser</span>'
             : '<span class="badge ok">à jour ✓' + (next ? ' — prochaine ' + humanDelay(todayStr(), next) : '') + '</span>') +
        '</div><div class="boxes">';
      for (var b = 0; b < 5; b++) {
        html += '<div class="box"><span class="box-num">Boîte ' + (b + 1) + '</span>' +
          '<span class="box-count">' + dist[b] + '</span></div>';
      }
      html += '</div><p class="hint">Boîte 1 = à revoir souvent · Boîte 5 = bien mémorisée (revue tous les 16 jours).</p></div>';
    }

    html += '<div class="row spread deck-tools"><h2>Le contenu du paquet</h2><div class="row">' +
      '<button class="btn' + (deck.cards.length ? ' small' : ' primary') + '" onclick="App.newCard(\'' + deck.id + '\')">+ Ajouter une fiche</button>' +
      '<button class="btn small" onclick="App.editDeck(\'' + deck.id + '\')">✏️ Modifier le paquet</button>' +
      (deck.cards.length ? '<button class="btn small" onclick="App.exportDeck(\'' + deck.id + '\')">📤 Exporter</button>' : '') +
      '<button class="btn small danger" onclick="App.deleteDeck(\'' + deck.id + '\')">🗑️ Supprimer le paquet</button></div></div>';

    if (!deck.cards.length) {
      html += '<div class="empty"><div class="big">📝</div><p>Ce paquet est vide. Ajoute ta première fiche !</p></div>';
    } else {
      html += '<div class="card-list">';
      deck.cards.forEach(function (c) {
        var front, back;
        if (c.type === "riddle") {
          front = "Énigme : " + c.answer;
          back = plural(c.clues.length, "indice") + " — « " + c.clues[0] + " »";
        } else {
          front = c.question;
          back = c.answer;
        }
        html += '<div class="card-item">' +
          '<span class="badge ' + (c.type === "riddle" ? 'riddle">énigme' : 'classic">fiche') + '</span>' +
          '<div class="content"><div class="q">' + escFr(front) + '</div><div class="a">' + escFr(back) + '</div></div>' +
          '<div class="actions">' +
          '<button class="btn small" aria-label="Modifier la fiche" onclick="App.editCard(\'' + deck.id + '\',\'' + c.id + '\')">✏️</button>' +
          '<button class="btn small danger" aria-label="Supprimer la fiche" onclick="App.deleteCard(\'' + deck.id + '\',\'' + c.id + '\')">🗑️</button>' +
          '</div></div>';
      });
      html += '</div>';
    }
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------------- Vue : formulaire de fiche ---------------- */

  function renderCardForm(deckId, cardId) {
    view = "card-form";
    var deck = findDeck(deckId);
    if (!deck) { renderHome(); return; }
    var card = cardId ? findCard(deck, cardId) : null;
    var type = card ? card.type : "classic";

    appEl.innerHTML =
      '<button class="btn ghost small" onclick="App.openDeck(\'' + deck.id + '\')">← ' + esc(deck.name) + '</button>' +
      '<h1 class="mt">' + (card ? "Modifier la fiche" : "Nouvelle fiche") + '</h1>' +
      '<div class="card mt">' +
      '<label for="card-type">Type de fiche</label>' +
      '<select id="card-type" onchange="App.onCardTypeChange()"' + (card ? " disabled" : "") + '>' +
      '<option value="classic"' + (type === "classic" ? " selected" : "") + '>Question / Réponse</option>' +
      '<option value="riddle"' + (type === "riddle" ? " selected" : "") + '>Énigme à indices progressifs</option>' +
      '</select>' +
      '<div id="card-fields"></div>' +
      '<div class="row mt">' +
      '<button class="btn primary" onclick="App.saveCard(\'' + deck.id + '\',' + (card ? "'" + card.id + "'" : "null") + ')">💾 Enregistrer</button>' +
      (card ? '' : '<button class="btn" onclick="App.saveCard(\'' + deck.id + '\', null, true)">💾 Enregistrer et ajouter une autre</button>') +
      '<button class="btn ghost" onclick="App.openDeck(\'' + deck.id + '\')">Annuler</button>' +
      '</div></div>';

    renderCardFields(type, card);
  }

  function renderCardFields(type, card) {
    var el = document.getElementById("card-fields");
    if (type === "riddle") {
      el.innerHTML =
        '<label for="card-answer">Mot ou expression à trouver</label>' +
        '<input type="text" id="card-answer" value="' + esc(card ? card.answer : "") + '" placeholder="Ex. : Volcan">' +
        '<label for="card-clues">Indices (un par ligne, du plus vague au plus évident)</label>' +
        '<textarea id="card-clues" rows="6" placeholder="Indice 1&#10;Indice 2&#10;Indice 3&#10;Indice 4&#10;Indice 5">' +
        esc(card && card.clues ? card.clues.join("\n") : "") + '</textarea>' +
        '<p class="hint">Les indices seront révélés un par un. Cinq indices est un bon format, mais tu peux en mettre plus ou moins.</p>';
    } else {
      el.innerHTML =
        '<label for="card-question">Question (recto)</label>' +
        '<textarea id="card-question" rows="3" placeholder="Ex. : Quelle est la capitale de l\'Australie ?">' +
        esc(card ? card.question : "") + '</textarea>' +
        '<label for="card-answer">Réponse (verso)</label>' +
        '<textarea id="card-answer" rows="3" placeholder="Ex. : Canberra">' + esc(card ? card.answer : "") + '</textarea>' +
        '<label for="card-wrong">Mauvaises réponses pour le quiz (facultatif, une par ligne)</label>' +
        '<textarea id="card-wrong" rows="3" placeholder="Sydney&#10;Melbourne&#10;Perth">' +
        esc(card && card.wrong ? card.wrong.join("\n") : "") + '</textarea>' +
        '<p class="hint">Avec au moins une mauvaise réponse, la fiche est aussi proposée dans le mode quiz.</p>' +
        '<label for="card-hint">Indice du quiz (facultatif)</label>' +
        '<input type="text" id="card-hint" value="' + esc(card ? card.hint : "") + '">' +
        '<label for="card-explanation">Explication (facultatif)</label>' +
        '<textarea id="card-explanation" rows="3">' + esc(card ? card.explanation : "") + '</textarea>' +
        '<p class="hint">Affichée après la réponse, en révision comme en quiz.</p>';
    }
    var first = el.querySelector("input, textarea");
    if (first) first.focus();
  }

  function onCardTypeChange() {
    renderCardFields(document.getElementById("card-type").value, null);
  }

  function saveCard(deckId, cardId, addAnother) {
    var deck = findDeck(deckId);
    if (!deck) return;
    var type = document.getElementById("card-type").value;
    var answer = document.getElementById("card-answer").value.trim();

    var data;
    if (type === "riddle") {
      var clues = document.getElementById("card-clues").value
        .split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      if (!answer) { toast("Indique le mot à trouver."); return; }
      if (!clues.length) { toast("Ajoute au moins un indice."); return; }
      data = { type: "riddle", answer: answer, clues: clues };
    } else {
      var question = document.getElementById("card-question").value.trim();
      if (!question) { toast("Écris la question."); return; }
      if (!answer) { toast("Écris la réponse."); return; }
      // undefined = champ vide : il écrase l'ancienne valeur et disparaît à l'enregistrement.
      var wrong = cleanWrong(document.getElementById("card-wrong").value.split("\n"), answer);
      data = {
        type: "classic", question: question, answer: answer,
        wrong: wrong.length ? wrong : undefined,
        hint: document.getElementById("card-hint").value.trim() || undefined,
        explanation: document.getElementById("card-explanation").value.trim() || undefined
      };
    }

    if (cardId) {
      var card = findCard(deck, cardId);
      if (card.accept && card.answer !== data.answer) delete card.accept; // ces variantes étaient celles de l'ancienne réponse
      if (card.say && (card.answer !== data.answer || card.question !== data.question)) delete card.say; // la voix lirait l'ancien texte
      Object.assign(card, data);
      toast("Fiche modifiée.");
    } else {
      data.id = uid();
      deck.cards.push(data);
      toast("Fiche ajoutée.");
    }
    save();
    if (addAnother) renderCardForm(deckId, null);
    else renderDeck(deckId);
  }

  function deleteCard(deckId, cardId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    if (!confirm("Supprimer cette fiche ?")) return;
    deck.cards = deck.cards.filter(function (c) { return c.id !== cardId; });
    save();
    renderDeck(deckId);
  }

  /* ---------------- Mode révision (fiches classiques) ---------------- */

  // Démarre une session : en mode Leitner, on ne révise que les fiches dues ;
  // en mode libre, toutes les fiches classiques.
  function startStudy(deckId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    if (isLeitner(deck)) {
      var due = dueCards(deck);
      if (!due.length) { toast("Aucune fiche à réviser aujourd'hui 🎉"); renderDeck(deckId); return; }
      beginStudy(deck, shuffle(due), true);
    } else {
      var pool = cardsOfType(deck, "classic");
      if (!pool.length) return;
      beginStudy(deck, shuffle(pool), false);
    }
  }

  // Mode Leitner : réviser toutes les fiches maintenant, même celles pas encore dues.
  function studyAhead(deckId) {
    var deck = findDeck(deckId);
    if (!deck || !isLeitner(deck)) return;
    var pool = cardsOfType(deck, "classic");
    if (!pool.length) return;
    ensureSrs(deck);
    beginStudy(deck, shuffle(pool), true);
  }

  function beginStudy(deck, cards, srs) {
    session = {
      mode: "study",
      deckId: deck.id,
      cards: cards,
      index: 0,
      revealed: false,
      known: [],
      unknown: [],
      srs: srs // met à jour les boîtes Leitner lors de la notation
    };
    renderStudy();
  }

  function renderStudy() {
    view = "study";
    var s = session;
    var deck = findDeck(s.deckId);
    if (s.index >= s.cards.length) { renderStudySummary(); return; }
    var card = s.cards[s.index];
    var pct = Math.round((s.index / s.cards.length) * 100);
    var boxTag = (s.srs && card.srs) ? '<span class="counter"> · boîte ' + card.srs.box + '/5</span>' : '';

    appEl.innerHTML =
      '<div class="row spread">' +
      '<button class="btn ghost small" onclick="App.openDeck(\'' + deck.id + '\')">✕ Quitter</button>' +
      '<span class="counter">Fiche ' + (s.index + 1) + ' / ' + s.cards.length + boxTag + '</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="study-card">' +
      '<div class="question">' + escFr(card.question) + '</div>' +
      (s.revealed ? '<div class="answer">' + escFr(card.answer) + '</div>' +
        (card.explanation ? '<p class="explanation">' + escFr(card.explanation) + '</p>' : '') + helpHtml(card, card.answer) : '') +
      '</div>' +
      '<div class="study-actions">' +
      (s.revealed
        ? '<button class="btn danger" onclick="App.gradeCard(false)">❌ Je ne savais pas</button>' +
          '<button class="btn success" onclick="App.gradeCard(true)">✅ Je savais</button>'
        : '<button class="btn primary" onclick="App.revealAnswer()">Voir la réponse</button>') +
      '</div>';
    window.scrollTo(0, 0);
  }

  function revealAnswer() {
    session.revealed = true;
    renderStudy();
  }

  function gradeCard(known) {
    var s = session;
    var card = s.cards[s.index];
    (known ? s.known : s.unknown).push(card);
    if (s.srs && card.type === "classic") {
      applyLeitner(card, known);
      save();
    }
    countAnswer();
    s.index++;
    s.revealed = false;
    renderStudy();
  }

  function renderStudySummary() {
    var s = session;
    var deck = findDeck(s.deckId);
    var total = s.cards.length;
    var pct = Math.round((s.known.length / total) * 100);
    var emoji = pct === 100 ? "🏆" : pct >= 60 ? "👏" : "💪";

    var html =
      '<div class="card" style="text-align:center">' +
      '<h1>' + emoji + ' Révision terminée !</h1>' +
      '<div class="score-big">' + s.known.length + ' / ' + total + '</div>' +
      '<p class="subtitle">' + pct + ' % de bonnes réponses</p>';

    // Message Leitner : quand revoir ces fiches.
    if (s.srs) {
      var next = nextDueStr(deck);
      var remaining = dueCards(deck).length;
      html += '<p class="subtitle">' +
        (remaining > 0
          ? 'Encore ' + plural(remaining, "fiche") + ' à réviser aujourd\'hui.'
          : (next ? 'Prochaine révision de ce paquet ' + humanDelay(todayStr(), next) + '.' : 'Paquet terminé pour aujourd\'hui !')) +
        '</p>';
    }

    html += '<div class="study-actions">' +
      (s.unknown.length
        ? '<button class="btn primary" onclick="App.retryUnknown()">🔁 Revoir les ' + s.unknown.length + ' ratée' + (s.unknown.length > 1 ? "s" : "") + '</button>'
        : '') +
      '<button class="btn" onclick="App.restartStudy()">🔀 Refaire tout le paquet</button>' +
      '<button class="btn ghost" onclick="App.openDeck(\'' + deck.id + '\')">Retour au paquet</button>' +
      '</div></div>';

    if (s.unknown.length) {
      html += '<div class="card mt"><h2>À retravailler</h2>';
      s.unknown.forEach(function (c) {
        html += '<div class="summary-line"><span>' + escFr(c.question) + '</span><strong>' + escFr(c.answer) + '</strong></div>';
      });
      html += '</div>';
    }
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // Rejouer les fiches ratées, sans toucher aux boîtes Leitner (pur entraînement).
  function retryUnknown() {
    var deck = findDeck(session.deckId);
    beginStudy(deck, shuffle(session.unknown.slice()), false);
  }

  // Révision libre de toutes les fiches, sans mise à jour des boîtes.
  function restartStudy() {
    var deck = findDeck(session.deckId);
    var pool = cardsOfType(deck, "classic");
    if (!pool.length) { renderDeck(deck.id); return; }
    beginStudy(deck, shuffle(pool), false);
  }

  /* ---------------- Mode quiz (QCM) ---------------- */

  // Une fiche classique sert aussi de question de QCM dès qu'elle a une mauvaise réponse.
  function isQuizCard(c) {
    return c.type === "classic" && Array.isArray(c.wrong) && c.wrong.length > 0;
  }

  function quizCards(deck) {
    return deck.cards.filter(isQuizCard);
  }

  function startQuiz(deckId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    var pool = quizCards(deck);
    if (!pool.length) return;
    beginQuiz(deck, shuffle(pool));
  }

  // Le quiz est un pur entraînement : il ne touche pas aux boîtes Leitner.
  function beginQuiz(deck, cards) {
    session = {
      mode: "quiz",
      deckId: deck.id,
      cards: cards,
      index: 0,
      choices: quizChoices(cards[0]),
      picked: null, // indice du choix cliqué, null tant qu'on n'a pas répondu
      hintShown: false,
      score: 0,
      missed: []
    };
    renderQuiz();
  }

  function quizChoices(card) {
    return shuffle([card.answer].concat(card.wrong));
  }

  function renderQuiz() {
    view = "quiz";
    var s = session;
    var deck = findDeck(s.deckId);
    if (s.index >= s.cards.length) { renderQuizSummary(); return; }
    var card = s.cards[s.index];
    var answered = s.picked !== null;
    var good = answered && s.choices[s.picked] === card.answer;
    var pct = Math.round((s.index / s.cards.length) * 100);

    var html =
      '<div class="row spread">' +
      '<button class="btn ghost small" onclick="App.openDeck(\'' + deck.id + '\')">✕ Quitter</button>' +
      '<span class="counter">Question ' + (s.index + 1) + ' / ' + s.cards.length + '</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="card">' +
      '<div class="quiz-question">' + escFr(card.question) + '</div>' + answersHtml(s.choices, s.picked, answered ? card.answer : null, "answerQuiz");

    if (answered) {
      html += '<div class="feedback ' + (good ? 'good">Bonne réponse !' : 'bad">Ce n\'est pas ça.') + '</div>' +
        (card.explanation ? '<p class="explanation">' + escFr(card.explanation) + '</p>' : '') + helpHtml(card, s.choices[s.picked]);
    } else if (s.hintShown) {
      html += '<p class="quiz-hint">' + escFr(card.hint) + '</p>';
    }
    html += '</div><div class="study-actions">';
    if (answered) {
      html += '<button class="btn primary" id="quiz-next" onclick="App.nextQuiz()">' +
        (s.index + 1 < s.cards.length ? "Question suivante →" : "Voir le résultat") + '</button>';
    } else if (card.hint && !s.hintShown) {
      html += '<button class="btn" onclick="App.showQuizHint()">💡 Indice</button>';
    }
    html += '</div>';

    appEl.innerHTML = html;
    var next = document.getElementById("quiz-next");
    if (next) next.focus({ preventScroll: true });
    else window.scrollTo(0, 0);
  }

  function answerQuiz(i) {
    var s = session;
    if (s.picked !== null) return;
    var card = s.cards[s.index];
    s.picked = i;
    if (s.choices[i] === card.answer) s.score++;
    else s.missed.push(card);
    countAnswer();
    renderQuiz();
  }

  function showQuizHint() {
    session.hintShown = true;
    renderQuiz();
  }

  function nextQuiz() {
    var s = session;
    s.index++;
    s.picked = null;
    s.hintShown = false;
    if (s.index < s.cards.length) s.choices = quizChoices(s.cards[s.index]);
    renderQuiz();
  }

  function renderQuizSummary() {
    var s = session;
    var deck = findDeck(s.deckId);
    var total = s.cards.length;
    var pct = Math.round((s.score / total) * 100);
    var emoji = pct === 100 ? "🏆" : pct >= 60 ? "👏" : "💪";
    var n = s.missed.length;

    var html =
      '<div class="card" style="text-align:center">' +
      '<h1>' + emoji + ' Quiz terminé !</h1>' +
      '<div class="score-big">' + s.score + ' / ' + total + '</div>' +
      '<p class="subtitle">' + pct + ' % de bonnes réponses</p>' +
      '<div class="study-actions">' +
      (n ? '<button class="btn primary" onclick="App.retryQuiz()">🔁 Refaire ' +
        (n > 1 ? 'les ' + n + ' questions ratées' : 'la question ratée') + '</button>' : '') +
      '<button class="btn" onclick="App.startQuiz(\'' + deck.id + '\')">🔀 Recommencer</button>' +
      '<button class="btn ghost" onclick="App.openDeck(\'' + deck.id + '\')">Retour au paquet</button>' +
      '</div></div>';

    if (n) {
      html += '<div class="card mt"><h2>À retravailler</h2>';
      s.missed.forEach(function (c) {
        html += '<div class="summary-line"><span>' + escFr(c.question) + '</span><strong>' + escFr(c.answer) + '</strong></div>';
      });
      html += '</div>';
    }
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function retryQuiz() {
    beginQuiz(findDeck(session.deckId), shuffle(session.missed));
  }

  /* ---------------- Titi-tac (quiz chronométré) ---------------- */

  var TITITAC_MAX = 20; // questions par partie, tirées au hasard

  // Un dessin par réponse, dans l'ordre des couleurs .k0 à .k3 : la banane, la casquette
  // de Titi, le réverbère et la plume de Chouquette. En groupe, on peut dire « la banane ! ».
  function tileSvg(i) {
    return i === 0 ? bananaSvg() : '<svg viewBox="0 0 40 40" aria-hidden="true">' + [
      '<path d="M5 24C2 12 11 6 21 6C31 6 38 13 35 24C26 20 14 20 5 24Z" fill="#6d62ff"/><path d="M21 6C18 10 16 15 16 20M21 6C25 10 26 15 26 20" stroke="#4a3fd6" stroke-width="1.5" fill="none"/><circle cx="21" cy="6" r="2.2" fill="#4a3fd6"/><path d="M3 26C10 19 30 19 37 26C38 31 29 27 20 27C11 27 2 31 3 26Z" fill="#332b9e"/>',
      '<path d="M20 23V36M13 36H27" stroke="#1b1650" stroke-width="3.5" stroke-linecap="round"/><path d="M12 11H28L25 25H15Z" fill="#ffc93c" stroke="#1b1650" stroke-width="2" stroke-linejoin="round"/><path d="M10 11L20 3L30 11Z" fill="#1b1650" stroke="#1b1650" stroke-width="2" stroke-linejoin="round"/>',
      '<path d="M11 31C7 17 17 6 34 4C35 11 33 16 30 19L25 19L28 22C24 28 18 31 11 31Z" fill="#c98a4b"/><path d="M5 37C10 27 17 18 27 11" stroke="#7a4a1e" stroke-width="2.2" stroke-linecap="round" fill="none"/>'
    ][i - 1] + '</svg>';
  }

  // Mauvaises réponses d'une fiche : les siennes si elle en a, sinon les réponses
  // d'autres fiches du même type, en privilégiant celles de longueur proche.
  function titiTacWrong(deck, card) {
    if (card.type === "classic" && Array.isArray(card.wrong) && card.wrong.length) {
      return shuffle(card.wrong).slice(0, 3);
    }
    var seen = [card.answer.trim().toLowerCase()];
    var others = [];
    shuffle(cardsOfType(deck, card.type)).forEach(function (c) {
      var key = c.answer.trim().toLowerCase();
      if (seen.indexOf(key) !== -1) return;
      seen.push(key);
      others.push(c.answer);
    });
    others.sort(function (a, b) {
      return Math.abs(a.length - card.answer.length) - Math.abs(b.length - card.answer.length);
    });
    return shuffle(others.slice(0, 6)).slice(0, 3);
  }

  // Toutes les fiches (énigmes comprises) pour lesquelles on peut proposer un choix.
  function titiTacCards(deck) {
    return deck.cards.filter(function (c) { return titiTacWrong(deck, c).length > 0; });
  }

  function titiTacQuestion(card) {
    return card.type === "riddle"
      ? "Qui suis-je ?\n" + card.clues.slice(0, 3).map(function (c) { return "• " + c; }).join("\n")
      : card.question;
  }

  // Choix mélangés et temps accordé pour une question.
  function titiTacRound(deck, card) {
    var choices = shuffle([card.answer].concat(titiTacWrong(deck, card)));
    // 20 s, davantage s'il y a beaucoup à lire (60 s au plus).
    var chars = titiTacQuestion(card).length + choices.join("").length;
    return { choices: choices, limit: Math.min(20 + Math.round(Math.max(chars - 160, 0) / 20), 60) * 1000 };
  }

  // 1000 points pour une réponse immédiate, 500 à la dernière seconde,
  // plus 100 par bonne réponse d'affilée (500 au plus).
  function titiTacGain(left, limit, streak) {
    return Math.round(500 + 500 * left / limit) + Math.min(streak - 1, 5) * 100;
  }

  function startTitiTac(deckId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    beginTitiTac(shuffle(titiTacCards(deck)).slice(0, TITITAC_MAX).map(function (c) { return { card: c, deckId: deckId }; }), deckId);
  }

  /* Le Titi-tac du jour : dix questions au plus, tirées des fiches vues en séance aujourd'hui.
     Le nombre de questions ne grandit pas avec le travail fait, sinon les records ne se
     compareraient pas. */
  var TODAY_TAC_MIN = 4, TODAY_TAC_MAX = 10;

  function todayCards() {
    var ids = progress.seen.date === todayStr() ? progress.seen.cards : [];
    return flatten(decks.map(function (d) {
      return d.cards.filter(function (c) { return ids.indexOf(c.id) !== -1 && titiTacWrong(d, c).length; })
        .map(function (c) { return { card: c, deckId: d.id }; });
    }));
  }

  function startTodayTac() {
    beginTitiTac(shuffle(todayCards()).slice(0, TODAY_TAC_MAX), null);
  }

  function todayTacHtml() {
    return todayCards().length < TODAY_TAC_MIN ? '' : '<button class="big-btn soft" onclick="App.startTodayTac()">Titi-tac du jour<small>' +
      (progress.tacBest ? "Ton record : " + plural(progress.tacBest, "point") : "Contre la montre, sur tes fiches du jour") + '</small></button>';
  }

  // deckId : le paquet où revenir, ou null pour le Titi-tac du jour.
  function beginTitiTac(items, deckId) {
    if (!items.length) return;
    // Pur entraînement, comme le quiz : les boîtes Leitner ne bougent pas.
    session = {
      mode: "titi-tac", deckId: deckId, index: 0,
      cards: items.map(function (it) { return it.card; }), from: items.map(function (it) { return it.deckId; }),
      points: 0, streak: 0, bestStreak: 0, score: 0, missed: []
    };
    openTitiTacQuestion();
  }

  function openTitiTacQuestion() {
    var s = session;
    if (s.index >= s.cards.length) { renderTitiTacSummary(); return; }
    var card = s.cards[s.index];
    var round = titiTacRound(findDeck(s.from[s.index]), card);
    s.choices = round.choices;
    s.limit = round.limit;
    s.answered = false;
    s.picked = null;
    s.deadline = Date.now() + s.limit;
    renderTitiTac();
    updateTitiTacTimer(s.limit, s.limit);

    clearInterval(s.timer);
    s.timer = setInterval(function () {
      // Partie quittée ou question déjà répondue : le chrono s'arrête.
      if (session !== s || view !== "titi-tac" || s.answered) { clearInterval(s.timer); return; }
      var left = s.deadline - Date.now();
      if (left <= 0) { answerTitiTac(null); return; }
      updateTitiTacTimer(left, s.limit);
    }, 100);
  }

  function updateTitiTacTimer(left, limit) {
    document.getElementById("tac-time").textContent = Math.ceil(left / 1000);
    document.getElementById("tac-bar").style.width = (left / limit * 100) + "%";
  }

  // i = indice du choix cliqué, ou null si le temps est écoulé.
  function answerTitiTac(i) {
    var s = session;
    if (s.answered) return;
    var card = s.cards[s.index];
    var left = Math.max(s.deadline - Date.now(), 0);
    if (left === 0) i = null;
    clearInterval(s.timer);
    s.answered = true;
    s.picked = i;
    s.gain = 0;
    if (i !== null && s.choices[i] === card.answer) {
      s.score++;
      s.streak++;
      s.bestStreak = Math.max(s.bestStreak, s.streak);
      s.gain = titiTacGain(left, s.limit, s.streak);
      s.points += s.gain;
    } else {
      s.streak = 0;
      s.missed.push(card);
    }
    if (i !== null) countAnswer();
    renderTitiTac();
  }

  function nextTitiTac() {
    if (!session.answered) return;
    session.index++;
    openTitiTacQuestion();
  }

  function titiTacClockHtml() {
    return '<div class="tac-clock"><span id="tac-time"></span>' +
      '<div class="progress-track"><div class="tac-bar" id="tac-bar"></div></div></div>';
  }

  function titiTacFeedbackHtml(gain, streak, picked) {
    return '<div class="feedback ' + (gain > 0 ? "good" : "bad") + '">' +
      (gain > 0
        ? "🎉 +" + gain + " points" + (streak > 1 ? " — 🔥 série de " + streak : "")
        : picked === null ? "⏰ Temps écoulé !" : "Ce n'est pas ça.") + '</div>';
  }

  // o.correct : indice de la bonne réponse, une fois révélée.
  // o.waiting : réponse donnée, résultat pas encore connu.
  function titiTacGridHtml(choices, o) {
    var html = '<div class="tac-grid">';
    choices.slice(0, 4).forEach(function (choice, i) {
      var cls = "", tag = "";
      if (o.correct !== undefined) {
        if (i === o.correct) tag = "Bonne réponse";
        else if (i === o.picked) tag = "Ta réponse";
        if (i !== o.correct) cls = i === o.picked ? " dim mine" : " dim";
      } else if (o.waiting && i !== o.picked) {
        cls = " dim";
      }
      html += '<button class="tac-choice k' + i + cls + '" onclick="App.' + o.handler + '(' + i + ')"' +
        (o.disabled ? " disabled" : "") + '><span class="tac-tile">' + tileSvg(i) + '</span><span>' + escFr(choice) + '</span>' + (tag ? '<small>' + tag + '</small>' : '') + '</button>';
    });
    return html + '</div>';
  }

  function renderTitiTac() {
    view = "titi-tac";
    var s = session;
    var card = s.cards[s.index];

    var html =
      '<div class="row spread">' +
      '<button class="btn ghost small" onclick="App.' + (s.deckId ? "openDeck(\'" + s.deckId + "\')" : "goHome()") + '">✕ Quitter</button>' +
      '<span class="counter">Question ' + (s.index + 1) + ' / ' + s.cards.length + ' — ' + plural(s.points, "point") + '</span></div>';
    if (!s.answered) html += titiTacClockHtml();
    html += '<div class="card mt"><div class="quiz-question">' + escFr(titiTacQuestion(card)) + '</div></div>';

    if (s.answered) html += titiTacFeedbackHtml(s.gain, s.streak, s.picked);
    html += titiTacGridHtml(s.choices, {
      handler: "answerTitiTac", disabled: s.answered, picked: s.picked,
      correct: s.answered ? s.choices.indexOf(card.answer) : undefined
    });

    if (s.answered) {
      if (card.explanation) html += '<div class="card mt"><p class="explanation">' + escFr(card.explanation) + '</p></div>';
      html += '<div class="study-actions"><button class="btn primary" id="tac-next" onclick="App.nextTitiTac()">' +
        (s.index + 1 < s.cards.length ? "Question suivante →" : "Voir le résultat") + '</button></div>';
    }
    appEl.innerHTML = html;
    var next = document.getElementById("tac-next");
    if (next) next.focus({ preventScroll: true });
    else window.scrollTo(0, 0);
  }

  function renderTitiTacSummary() {
    view = "titi-tac-summary";
    var s = session;
    var total = s.cards.length;
    var pct = Math.round((s.score / total) * 100);
    var today = !s.deckId, old = progress.tacBest, record = today && s.points > old;
    if (record) { progress.tacBest = s.points; saveProgress(); }
    var html =
      '<div class="card" style="text-align:center">' +
      '<h1>' + (pct === 100 || record && old ? "🏆" : pct >= 60 ? "👏" : "💪") + (record && old ? " Nouveau record !" : " Partie terminée !") + '</h1>' +
      '<div class="score-big">' + plural(s.points, "point") + '</div>' +
      '<p class="subtitle">' + s.score + ' / ' + total + ' bonnes réponses — 🔥 meilleure série : ' + s.bestStreak + '</p>' +
      (today ? '<p>' + (record ? old ? "L'ancien était à " + plural(old, "point") + ". Titi vérifie le chrono, il n'y croit pas."
        : "C'est ton premier record. À toi de le battre." : s.points && s.points === old ? "Pile ton record. Titi demande à voir la vidéo."
        : old ? "Ton record tient toujours : " + plural(old, "point") + "." : "Pas encore de record. Mais maintenant, tu connais les réponses.") + '</p>' : '') +
      '<div class="study-actions">' +
      '<button class="btn primary" onclick="App.' + (today ? "startTodayTac()" : "startTitiTac(\'" + s.deckId + "\')") + '">🔁 Rejouer</button>' +
      (today ? '<button class="btn ghost" onclick="App.goHome()">Retour à l\'accueil</button>'
        : '<button class="btn ghost" onclick="App.openDeck(\'' + s.deckId + '\')">Retour au paquet</button>') +
      '</div></div>';
    if (s.missed.length) {
      html += '<div class="card mt"><h2>À retravailler</h2>';
      s.missed.forEach(function (c) {
        html += '<div class="summary-line"><span>' + escFr(c.type === "riddle" ? c.clues[0] : c.question) + '</span><strong>' + escFr(c.answer) + '</strong></div>';
      });
      html += '</div>';
    }
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------------- Titi-tac à plusieurs (WebRTC via PeerJS) ----------------
     L'appareil de l'hôte fait autorité : il tire les questions, mesure le temps
     et compte les points. Le serveur public PeerJS ne sert qu'à mettre les
     appareils en relation. L'écran de l'hôte et ceux des joueurs affichent les
     mêmes messages, reçus par multiReceive(). */

  var MULTI_PREFIX = "quiztiti-kahoot-"; // ancien nom, jamais affiché : le changer empêcherait de jouer avec une appli pas encore à jour
  var MULTI_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans I, O, 0 ni 1
  var MULTI_MAX_PLAYERS = 30;
  var multi = null; // partie à plusieurs en cours (hôte ou joueur)

  function loadPeerJs(done) {
    if (window.Peer) { done(true); return; }
    var el = document.createElement("script");
    el.src = "js/vendor/peerjs.min.js";
    el.onload = function () { done(!!window.Peer); };
    el.onerror = function () { el.remove(); done(false); };
    document.head.appendChild(el);
  }

  function multiCode() {
    var code = "";
    for (var i = 0; i < 5; i++) code += MULTI_ALPHABET[Math.floor(Math.random() * MULTI_ALPHABET.length)];
    return code;
  }

  function hashCode() {
    var m = /^#(?:titi-tac|kahoot)=([A-Za-z0-9]{5})$/.exec(location.hash); // kahoot : les liens d'avant la v29
    return m ? m[1].toUpperCase() : "";
  }

  function multiLink() {
    return location.href.split("#")[0] + "#titi-tac=" + multi.code;
  }

  // Identifie ce joueur pour lui rendre son score s'il se reconnecte.
  function multiKey() {
    var k = null;
    try {
      k = sessionStorage.getItem("quiztiti.titi-tac-key");
      if (!k) { k = uid() + uid(); sessionStorage.setItem("quiztiti.titi-tac-key", k); }
    } catch (e) { /* stockage indisponible */ }
    return k || uid() + uid();
  }

  function savedPseudo() {
    try { return localStorage.getItem("quiztiti.pseudo") || ""; } catch (e) { return ""; }
  }

  function savePseudo(name) {
    try { localStorage.setItem("quiztiti.pseudo", name); } catch (e) { /* tant pis */ }
  }

  // Évite que l'écran s'éteigne : un téléphone verrouillé perd la connexion.
  function multiKeepAwake() {
    var m = multi;
    if (!m || !navigator.wakeLock || m.wake || document.hidden) return;
    m.wake = true;
    navigator.wakeLock.request("screen").then(function (lock) {
      if (multi !== m) { lock.release(); return; }
      m.wake = lock;
      lock.addEventListener("release", function () { m.wake = null; });
    }).catch(function () { m.wake = null; });
  }

  function closeMulti() {
    var m = multi;
    if (!m) return;
    multi = null;
    clearInterval(m.timer);
    clearTimeout(m.timeout);
    if (m.wake && m.wake.release) m.wake.release();
    if (m.role === "host") {
      m.players.forEach(function (p) { if (p.conn && p.conn.open) p.conn.send({ t: "bye" }); });
    }
    // Petit délai pour laisser partir le dernier message.
    if (m.peer) setTimeout(function () { m.peer.destroy(); }, 300);
  }

  function clearTitiTacHash() {
    if (/^#(titi-tac|kahoot)/.test(location.hash)) history.replaceState(history.state, "", location.href.split("#")[0]);
  }

  function multiMessage(title, text, buttons) {
    view = "multi";
    appEl.innerHTML = '<div class="card" style="text-align:center"><h1>' + title + '</h1>' +
      '<p class="subtitle">' + esc(text) + '</p><div class="study-actions">' + (buttons || "") +
      '<button class="btn ghost" onclick="App.leaveMulti()">Quitter</button></div></div>';
  }

  // Quitter volontairement : on demande confirmation si une partie est en cours.
  function leaveMulti() {
    var m = multi;
    if (m && m.live) {
      var msg = m.role === "host" ? "Quitter arrête la partie pour tout le monde. Continuer ?" : "Quitter la partie ?";
      if (!confirm(msg)) return;
    }
    var deckId = m && m.deckId;
    closeMulti();
    clearTitiTacHash();
    if (deckId) renderDeck(deckId); else goBack();
  }

  /* ----- Côté hôte ----- */

  function hostTitiTac(deckId) {
    var deck = findDeck(deckId);
    if (!deck || !titiTacCards(deck).length) return;
    closeMulti();
    session = null;
    var m = multi = { role: "host", deckId: deckId, players: [], phase: "lobby", live: false };
    multiMessage("🎮 Titi-tac à plusieurs", "Ouverture de la partie…");
    loadPeerJs(function (ok) {
      if (multi !== m) return;
      if (!ok) { hostFailed("Impossible de charger le module multijoueur. Vérifie ta connexion."); return; }
      openHostPeer(m, 3);
    });
  }

  function hostFailed(text) {
    var deckId = multi.deckId;
    multiMessage("😕 Partie impossible", text,
      '<button class="btn primary" onclick="App.hostTitiTac(\'' + deckId + '\')">🔁 Réessayer</button>');
  }

  function openHostPeer(m, tries) {
    m.code = multiCode();
    var peer = m.peer = new window.Peer(MULTI_PREFIX + m.code);
    var opened = false;
    m.timeout = setTimeout(function () {
      if (multi === m && !opened) hostFailed("Le service de mise en relation ne répond pas.");
    }, 15000);
    peer.on("open", function () {
      if (multi !== m || opened) return;
      opened = true;
      clearTimeout(m.timeout);
      hostBroadcast();
    });
    peer.on("connection", function (conn) {
      if (multi !== m) { conn.close(); return; }
      conn.on("data", function (msg) { if (multi === m) hostReceive(conn, msg); });
      conn.on("close", function () { if (multi === m) hostLost(conn); });
      conn.on("error", function () { if (multi === m) hostLost(conn); });
    });
    // Les joueurs déjà connectés ne dépendent plus du service ; on s'y rattache
    // pour que d'autres puissent encore arriver.
    peer.on("disconnected", function () {
      if (multi !== m || !opened) return;
      setTimeout(function () {
        if (multi === m && peer.disconnected && !peer.destroyed) peer.reconnect();
      }, 3000);
    });
    peer.on("error", function (err) {
      if (multi !== m || opened) return;
      clearTimeout(m.timeout);
      peer.destroy();
      if (err.type === "unavailable-id" && tries > 1) { openHostPeer(m, tries - 1); return; }
      hostFailed(err.type === "browser-incompatible"
        ? "Ce navigateur ne permet pas de jouer à plusieurs."
        : "Le service de mise en relation est injoignable. Vérifie ta connexion.");
    });
  }

  function uniqueName(name) {
    var base = String(name == null ? "" : name).replace(/\s+/g, " ").trim().slice(0, 20) || "Joueur";
    var out = base, n = 2;
    while (multi.players.some(function (p) { return p.name.toLowerCase() === out.toLowerCase(); })) out = base + " " + n++;
    return out;
  }

  function newPlayer(key, name, conn) {
    return { key: key, name: uniqueName(name), conn: conn, online: true, points: 0, streak: 0, score: 0, picked: null, gain: 0 };
  }

  function hostReceive(conn, msg) {
    var m = multi;
    if (!msg || typeof msg !== "object") return;
    if (msg.t === "join") {
      if (typeof msg.key !== "string" || !msg.key) return;
      var p = m.players.filter(function (x) { return x.conn && x.key === msg.key; })[0];
      if (p) { // retour d'un joueur déconnecté : il retrouve son score
        var old = p.conn;
        p.conn = conn;
        p.online = true;
        if (old !== conn) old.close();
      } else {
        if (m.players.length >= MULTI_MAX_PLAYERS) { conn.send({ t: "refused" }); return; }
        m.players.push(newPlayer(msg.key, msg.name, conn));
      }
      // En pleine question, seuls le nouveau venu et l'hôte ont besoin d'être à jour.
      if (m.phase === "question") { conn.send(hostState(playerOf(conn))); hostCount(); }
      else hostBroadcast();
    } else if (msg.t === "answer") {
      var who = playerOf(conn);
      if (who && msg.q === m.index) hostAnswer(who, msg.i);
    }
  }

  function playerOf(conn) {
    return multi.players.filter(function (p) { return p.conn === conn; })[0];
  }

  function hostLost(conn) {
    var m = multi, p = playerOf(conn);
    if (!p || !p.online) return;
    p.online = false;
    if (m.phase === "lobby") {
      m.players.splice(m.players.indexOf(p), 1);
      hostBroadcast();
    } else if (m.phase === "question") {
      hostCount();
    }
  }

  // L'hôte peut jouer aussi, ou seulement animer (écran partagé).
  function hostPlays(on) {
    var m = multi;
    var name = document.getElementById("host-name").value;
    m.players = m.players.filter(function (p) { return p.conn; });
    if (on) {
      m.players.unshift(newPlayer("", name || "Hôte", null));
      if (name.trim()) savePseudo(name.trim());
    }
    hostBroadcast();
  }

  function hostStart() {
    var m = multi;
    var deck = findDeck(m.deckId);
    if (!m.players.length) return;
    m.cards = shuffle(titiTacCards(deck)).slice(0, TITITAC_MAX);
    m.players = m.players.filter(function (p) { return p.online; });
    m.players.forEach(function (p) { p.points = 0; p.streak = 0; p.score = 0; });
    m.index = -1;
    m.live = true;
    hostNext();
  }

  function hostNext() {
    var m = multi;
    m.index++;
    if (m.index >= m.cards.length) { hostEnd(); return; }
    var round = titiTacRound(findDeck(m.deckId), m.cards[m.index]);
    m.choices = round.choices;
    m.limit = round.limit;
    m.deadline = Date.now() + round.limit;
    m.phase = "question";
    m.players.forEach(function (p) { p.picked = null; p.gain = 0; });
    clearTimeout(m.timeout);
    // Une demi-seconde de grâce pour les réponses encore en route.
    m.timeout = setTimeout(function () { if (multi === m) hostReveal(); }, round.limit + 500);
    hostBroadcast();
  }

  function hostAnswer(p, i) {
    var m = multi;
    if (m.phase !== "question" || p.picked !== null) return;
    if (typeof i !== "number" || !(i in m.choices)) return;
    p.picked = i;
    p.left = Math.max(m.deadline - Date.now(), 0);
    hostCount();
  }

  // Annonce combien de joueurs ont répondu ; tout le monde a répondu → résultat.
  function hostCount() {
    var m = multi;
    var online = m.players.filter(function (p) { return p.online; });
    var n = online.filter(function (p) { return p.picked !== null; }).length;
    if (online.length && n === online.length) { hostReveal(); return; }
    hostSend(function () { return { t: "count", n: n, of: online.length }; });
  }

  function hostReveal() {
    var m = multi;
    if (m.phase !== "question") return;
    clearTimeout(m.timeout);
    m.phase = "result";
    var answer = m.cards[m.index].answer;
    m.players.forEach(function (p) {
      if (p.picked !== null && m.choices[p.picked] === answer) {
        p.streak++;
        p.score++;
        p.gain = titiTacGain(p.left, m.limit, p.streak);
        p.points += p.gain;
      } else {
        p.streak = 0;
      }
    });
    hostBroadcast();
  }

  function hostEnd() {
    multi.phase = "end";
    multi.live = false;
    hostBroadcast();
  }

  // Ce que voit un joueur (ou l'hôte simple animateur, p absent) à cet instant.
  function hostState(p) {
    var m = multi;
    if (m.phase === "lobby") {
      return { t: "lobby", deck: findDeck(m.deckId).name, me: p ? p.name : null, players: m.players.map(function (x) { return x.name; }) };
    }
    var ranked = m.players.slice().sort(function (a, b) { return b.points - a.points; });
    var board = ranked.map(function (x) { return { name: x.name, points: x.points, score: x.score }; });
    if (m.phase === "end") return { t: "end", board: board, me: p ? p.name : null, total: m.index };
    var card = m.cards[m.index];
    var msg = {
      t: m.phase, q: m.index, total: m.cards.length, text: titiTacQuestion(card), choices: m.choices,
      picked: p ? p.picked : null, playing: !!p, points: p ? p.points : 0, me: p ? p.name : null
    };
    if (m.phase === "question") {
      // La bonne réponse n'est jamais envoyée avant la fin de la question.
      msg.limit = m.limit;
      msg.left = Math.max(m.deadline - Date.now(), 0);
    } else {
      msg.correct = m.choices.indexOf(card.answer);
      msg.explanation = card.explanation || "";
      msg.gain = p ? p.gain : 0;
      msg.streak = p ? p.streak : 0;
      msg.board = board;
    }
    return msg;
  }

  function hostSend(make) {
    var m = multi;
    m.players.forEach(function (p) { if (p.conn && p.online && p.conn.open) p.conn.send(make(p)); });
    multiReceive(make(m.players.filter(function (p) { return !p.conn; })[0]));
  }

  function hostBroadcast() { hostSend(hostState); }

  /* ----- Côté joueur ----- */

  function renderJoin(code, error) {
    closeMulti();
    session = null;
    view = "join";
    appEl.innerHTML =
      '<h1>🎮 Rejoindre un Titi-tac</h1><div class="card mt">' +
      (error ? '<div class="feedback bad">' + esc(error) + '</div>' : '') +
      '<label for="join-code">Code de la partie</label>' +
      '<input type="text" id="join-code" maxlength="5" autocomplete="off" autocapitalize="characters" value="' + esc(code || "") + '" placeholder="Ex. : K7RMX">' +
      '<label for="join-name">Ton pseudo</label>' +
      '<input type="text" id="join-name" maxlength="20" autocomplete="off" value="' + esc(savedPseudo()) + '" onkeydown="if(event.key===\'Enter\')App.joinTitiTac()">' +
      '<p class="hint">Les autres joueurs voient ce pseudo : un surnom suffit. La mise en relation passe par le service public PeerJS, puis les appareils communiquent entre eux.</p>' +
      '<div class="row mt"><button class="btn primary" onclick="App.joinTitiTac()">🚀 Rejoindre</button>' +
      '<button class="btn ghost" onclick="App.leaveMulti()">Annuler</button></div></div>';
    document.getElementById(code ? "join-name" : "join-code").focus();
  }

  function joinTitiTac() {
    var code = document.getElementById("join-code").value.trim().toUpperCase();
    var name = document.getElementById("join-name").value.trim();
    if (!/^[A-Z0-9]{5}$/.test(code)) { toast("Le code compte 5 caractères."); return; }
    if (!name) { toast("Choisis un pseudo."); return; }
    savePseudo(name);
    connectGuest(code, name);
  }

  function rejoinTitiTac() { connectGuest(multi.code, multi.name); }

  function connectGuest(code, name) {
    closeMulti();
    var m = multi = { role: "guest", code: code, name: name, live: false };
    // Garde le code dans l'adresse : recharger la page permet de revenir.
    history.replaceState(history.state, "", location.href.split("#")[0] + "#titi-tac=" + code);
    multiMessage("🎮 Titi-tac à plusieurs", "Connexion à la partie " + code + "…");
    var fail = function (text) { if (multi === m) renderJoin(code, text); };
    loadPeerJs(function (ok) {
      if (multi !== m) return;
      if (!ok) { fail("Impossible de charger le module multijoueur. Vérifie ta connexion."); return; }
      var joined = false;
      var peer = m.peer = new window.Peer();
      m.timeout = setTimeout(function () {
        if (!joined) fail("Connexion impossible. Ce réseau bloque peut-être les parties à plusieurs : essaie un autre Wi-Fi ou la 4G.");
      }, 20000);
      peer.on("open", function () {
        if (multi !== m || m.conn) return;
        var conn = m.conn = peer.connect(MULTI_PREFIX + code, { reliable: true, serialization: "json" });
        conn.on("open", function () { conn.send({ t: "join", name: name, key: multiKey() }); });
        conn.on("data", function (msg) {
          if (multi !== m || !msg || typeof msg !== "object") return;
          joined = true;
          clearTimeout(m.timeout);
          if (msg.t === "refused") { fail("La partie est complète."); return; }
          if (msg.t === "bye") {
            m.live = false;
            if (!m.last || m.last.t !== "end") guestLost("L'hôte a quitté la partie.", false);
            return;
          }
          multiReceive(msg);
        });
        conn.on("close", function () {
          if (multi !== m || (m.last && m.last.t === "end") || m.gone) return;
          if (joined) guestLost("La connexion avec l'hôte est coupée.", true);
          else fail("L'hôte a refusé la connexion.");
        });
      });
      peer.on("error", function (err) {
        if (joined) return; // une partie en cours ne dépend plus du service
        fail(err.type === "peer-unavailable" ? "Aucune partie ouverte avec ce code."
          : err.type === "browser-incompatible" ? "Ce navigateur ne permet pas de jouer à plusieurs."
          : "Le service de mise en relation est injoignable. Vérifie ta connexion.");
      });
    });
  }

  function guestLost(text, canRetry) {
    clearInterval(multi.timer);
    multi.gone = true;
    multi.live = false;
    multiMessage("📡 Partie interrompue", text, canRetry
      ? '<button class="btn primary" onclick="App.rejoinTitiTac()">🔁 Se reconnecter</button>' : "");
  }

  /* ----- Affichage commun ----- */

  function answerMulti(i) {
    var m = multi, v = m.last;
    if (!v || v.t !== "question" || !v.playing || v.picked !== null || m.timeUp) return;
    v.picked = i;
    renderMultiQuestion();
    if (m.role === "guest") { if (m.conn.open) m.conn.send({ t: "answer", q: v.q, i: i }); }
    else hostAnswer(m.players.filter(function (p) { return !p.conn; })[0], i);
  }

  function multiReceive(msg) {
    var m = multi;
    if (msg.t === "count") {
      m.count = msg;
      var el = document.getElementById("multi-count");
      if (el) el.textContent = multiCountText();
      return;
    }
    if (["lobby", "question", "result", "end"].indexOf(msg.t) === -1) return;
    clearInterval(m.timer);
    m.last = msg;
    if (m.role === "guest") m.live = msg.t !== "end";
    multiKeepAwake();
    if (msg.t === "lobby") { renderLobby(); return; }
    if (msg.t === "end") { renderMultiEnd(); return; }
    if (msg.t === "result") {
      if (msg.playing && msg.picked !== null) countAnswer();
      renderMultiResult();
      return;
    }

    m.count = null;
    m.timeUp = false;
    m.localDeadline = Date.now() + Number(msg.left);
    renderMultiQuestion();
    window.scrollTo(0, 0);
    m.timer = setInterval(function () {
      if (multi !== m) { clearInterval(m.timer); return; }
      if (!multiTick()) {
        clearInterval(m.timer);
        m.timeUp = true;
        appEl.querySelectorAll(".tac-choice").forEach(function (b) { b.disabled = true; });
      }
    }, 100);
  }

  function multiTick() {
    var left = Math.max(multi.localDeadline - Date.now(), 0);
    updateTitiTacTimer(left, Number(multi.last.limit));
    return left > 0;
  }

  function multiCountText() {
    var c = multi.count;
    return c ? Number(c.n) + " / " + Number(c.of) + " ont répondu" : "";
  }

  function multiHeader(v) {
    return '<div class="row spread">' +
      '<button class="btn ghost small" onclick="App.leaveMulti()">✕ Quitter</button>' +
      '<span class="counter">Question ' + (Number(v.q) + 1) + ' / ' + Number(v.total) +
      (v.playing ? ' — ' + esc(v.me) + ' : ' + plural(Number(v.points), "point") : '') + '</span></div>';
  }

  function multiBoard(board, me, max) {
    var html = "";
    board.slice(0, max).forEach(function (r, i) {
      html += '<div class="summary-line' + (r.name === me ? ' board-me' : '') + '"><span>' +
        (["🥇", "🥈", "🥉"][i] || (i + 1) + ".") + ' ' + esc(r.name) + '</span><strong>' + plural(Number(r.points), "point") + '</strong></div>';
    });
    var mine = board.map(function (r) { return r.name; }).indexOf(me);
    if (mine >= max) {
      html += '<div class="summary-line board-me"><span>' + (mine + 1) + '. ' + esc(me) + '</span><strong>' + plural(Number(board[mine].points), "point") + '</strong></div>';
    }
    return html;
  }

  function renderLobby() {
    view = "multi";
    var m = multi, v = m.last, host = m.role === "host";
    var typed = document.getElementById("host-name"); // garde la saisie en cours
    var plays = host && v.me !== null;
    var html = '<button class="btn ghost small" onclick="App.leaveMulti()">✕ Quitter</button><h1 class="mt">🎮 Titi-tac à plusieurs</h1>' +
      '<p class="subtitle">' + esc(v.deck) + '</p>';
    if (host) {
      html += '<div class="card mt" style="text-align:center"><p class="counter">Code de la partie</p>' +
        '<div class="multi-code">' + m.code + '</div>' +
        '<p class="hint">Sur les autres appareils : ouvre QuizTiti, « Rejoindre un Titi-tac » dans l\'onglet « Fiches », puis tape ce code. Ou envoie le lien.</p>' +
        '<div class="study-actions"><button class="btn" onclick="App.shareTitiTac()">🔗 Partager le lien</button></div></div>' +
        '<div class="card mt"><label for="host-name">Ton pseudo</label>' +
        '<div class="guess-row"><input type="text" id="host-name" maxlength="20" autocomplete="off" value="' + esc(plays ? v.me : typed ? typed.value : savedPseudo()) + '"' + (plays ? " disabled" : "") + '>' +
        '<button class="btn" onclick="App.hostPlays(' + !plays + ')">' + (plays ? "Ne pas jouer" : "🙋 Je joue aussi") + '</button></div>' +
        '<p class="hint">Sans jouer, cet écran affiche les questions pour tout le monde. Garde cette page ouverte : la partie s\'arrête si elle se ferme.</p></div>';
    }
    html += '<div class="card mt"><h2>Joueurs (' + v.players.length + ')</h2>' +
      (v.players.length
        ? '<div class="row">' + v.players.map(function (n) { return '<span class="badge classic player">' + esc(n) + (n === v.me ? " (toi)" : "") + '</span>'; }).join("") + '</div>'
        : '<p class="counter">En attente des joueurs…</p>') + '</div>' +
      '<div class="study-actions">' + (host
        ? '<button class="btn primary" onclick="App.hostStart()"' + (v.players.length ? "" : " disabled") + '>🚀 Lancer la partie</button>'
        : '<p class="counter">L\'hôte va bientôt lancer la partie…</p>') + '</div>';
    var typing = typed && document.activeElement === typed;
    appEl.innerHTML = html;
    if (typing) document.getElementById("host-name").focus();
  }

  function shareTitiTac() {
    var link = multiLink();
    if (navigator.share) {
      navigator.share({ title: "Titi-tac sur QuizTiti", text: "Rejoins ma partie de Titi-tac avec le code " + multi.code, url: link }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(link).then(function () { toast("Lien copié."); }, function () { prompt("Lien de la partie :", link); });
    } else {
      prompt("Lien de la partie :", link);
    }
  }

  function renderMultiQuestion() {
    view = "multi";
    var v = multi.last;
    var locked = !v.playing || v.picked !== null;
    appEl.innerHTML = multiHeader(v) + titiTacClockHtml() +
      '<div class="card mt"><div class="quiz-question">' + escFr(v.text) + '</div></div>' +
      titiTacGridHtml(v.choices, { handler: "answerMulti", disabled: locked, picked: v.picked, waiting: v.playing && locked }) +
      '<p class="counter multi-status">' + (v.playing && locked ? "Réponse envoyée — " : "") + '<span id="multi-count">' + multiCountText() + '</span></p>';
    multiTick();
  }

  function renderMultiResult() {
    view = "multi";
    var m = multi, v = m.last;
    var html = multiHeader(v) + '<div class="card mt"><div class="quiz-question">' + escFr(v.text) + '</div></div>';
    if (v.playing) html += titiTacFeedbackHtml(Number(v.gain), Number(v.streak), v.picked);
    html += titiTacGridHtml(v.choices, { handler: "answerMulti", disabled: true, picked: v.picked, correct: v.correct });
    if (v.explanation) html += '<div class="card mt"><p class="explanation">' + escFr(v.explanation) + '</p></div>';
    html += '<div class="card mt"><h2>Classement</h2>' + multiBoard(v.board, v.me, 5) + '</div><div class="study-actions">';
    if (m.role === "host") {
      var last = v.q + 1 >= v.total;
      html += '<button class="btn primary" id="tac-next" onclick="App.hostNext()">' + (last ? "🏁 Voir le podium" : "Question suivante →") + '</button>' +
        (last ? '' : '<button class="btn ghost" onclick="App.hostFinish()">🏁 Terminer ici</button>');
    } else {
      html += '<p class="counter">L\'hôte passe à la suite…</p>';
    }
    appEl.innerHTML = html + '</div>';
    var next = document.getElementById("tac-next");
    if (next) next.focus({ preventScroll: true });
  }

  // Arrêt anticipé : la question affichée compte comme la dernière.
  function hostFinish() {
    multi.index++;
    hostEnd();
  }

  function renderMultiEnd() {
    view = "multi";
    var m = multi, v = m.last;
    var html = '<div class="card" style="text-align:center"><h1>🏆 Podium</h1>' +
      (v.board[0] ? '<div class="score-big">' + esc(v.board[0].name) + '</div><p class="subtitle">' + plural(Number(v.board[0].points), "point") + '</p>' : '') +
      '</div><div class="card mt"><h2>Classement final</h2>' + multiBoard(v.board, v.me, MULTI_MAX_PLAYERS);
    var mine = v.board.filter(function (r) { return r.name === v.me; })[0];
    if (mine) html += '<p class="counter">Tes bonnes réponses : ' + Number(mine.score) + ' / ' + Number(v.total) + '</p>';
    html += '</div><div class="study-actions">' +
      (m.role === "host"
        ? '<button class="btn primary" onclick="App.hostStart()">🔁 Rejouer avec les mêmes joueurs</button>'
        : '<p class="counter">Reste ici si l\'hôte relance une partie.</p>') +
      '<button class="btn ghost" onclick="App.leaveMulti()">Quitter</button></div>';
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------------- Mode énigmes ---------------- */

  function startRiddles(deckId) {
    var deck = findDeck(deckId);
    if (!deck) return;
    var pool = cardsOfType(deck, "riddle");
    if (!pool.length) return;
    session = {
      mode: "riddle",
      deckId: deckId,
      cards: shuffle(pool),
      index: 0,
      cluesShown: 1,
      state: "guessing", // guessing | solved | revealed
      points: 0,
      results: []
    };
    renderRiddle();
  }

  function currentRiddle() {
    return session.cards[session.index];
  }

  // Points : trouvé au 1er indice = nombre d'indices, puis dégressif ; réponse révélée = 0.
  function riddlePoints(card, cluesUsed) {
    return Math.max(card.clues.length - cluesUsed + 1, 1);
  }

  function renderRiddle(feedback) {
    view = "riddle";
    var s = session;
    var deck = findDeck(s.deckId);
    if (s.index >= s.cards.length) { renderRiddleSummary(); return; }
    var card = currentRiddle();
    var pct = Math.round((s.index / s.cards.length) * 100);

    var cluesHtml = "";
    for (var i = 0; i < s.cluesShown && i < card.clues.length; i++) {
      cluesHtml += "<li><strong>Indice " + (i + 1) + "\u00a0:</strong> " + escFr(card.clues[i]) + "</li>";
    }

    var body;
    if (s.state === "guessing") {
      var remaining = card.clues.length - s.cluesShown;
      body =
        '<div class="guess-row">' +
        '<input type="text" id="guess" placeholder="Ta réponse…" autocomplete="off" ' +
        'onkeydown="if(event.key===\'Enter\')App.submitGuess()">' +
        '<button class="btn primary" onclick="App.submitGuess()">Valider</button>' +
        '</div>' +
        '<div class="feedback bad" id="feedback">' + (feedback || "") + '</div>' +
        '<div class="study-actions">' +
        (remaining > 0
          ? '<button class="btn" onclick="App.nextClue()">💡 Indice suivant (' + remaining + ' restant' + (remaining > 1 ? "s" : "") + ')</button>'
          : '<button class="btn danger" onclick="App.giveUp()">🏳️ Voir la réponse</button>') +
        '</div>';
    } else {
      var solved = s.state === "solved";
      var pts = solved ? riddlePoints(card, s.cluesShown) : 0;
      body =
        '<div class="feedback ' + (solved ? "good" : "bad") + '">' +
        (solved ? "🎉 Bravo, trouvé avec " + plural(s.cluesShown, "indice") + " !" : "La réponse était :") +
        '</div>' +
        '<div class="reveal">' + esc(card.answer) + '</div>' +
        '<p class="counter">' + (solved ? "+" + plural(pts, "point") : "0 point") + '</p>' +
        '<div class="study-actions">' +
        '<button class="btn primary" onclick="App.nextRiddle()">' +
        (s.index + 1 < s.cards.length ? "Énigme suivante →" : "Voir le score final") +
        '</button></div>';
    }

    appEl.innerHTML =
      '<div class="row spread">' +
      '<button class="btn ghost small" onclick="App.openDeck(\'' + deck.id + '\')">✕ Quitter</button>' +
      '<span class="counter">Énigme ' + (s.index + 1) + ' / ' + s.cards.length + ' — ' + plural(s.points, "point") + '</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="study-card">' +
      '<ul class="clue-list">' + cluesHtml + '</ul>' +
      body +
      '</div>';

    var input = document.getElementById("guess");
    if (input) input.focus();
    window.scrollTo(0, 0);
  }

  function submitGuess() {
    var s = session;
    var card = currentRiddle();
    var input = document.getElementById("guess");
    var guess = input.value;
    if (!normalize(guess)) { input.focus(); return; }

    if (normalize(guess) === normalize(card.answer)) {
      s.points += riddlePoints(card, s.cluesShown);
      s.state = "solved";
      s.results.push({ card: card, solved: true, clues: s.cluesShown });
      countAnswer();
      renderRiddle();
    } else {
      // Mauvaise réponse : petit retour visuel, puis indice suivant s'il en reste.
      var fb = document.getElementById("feedback");
      fb.textContent = "« " + guess.trim() + " » n'est pas la bonne réponse.";
      input.value = "";
      input.classList.add("shake");
      setTimeout(function () { input.classList.remove("shake"); }, 350);
      if (s.cluesShown < card.clues.length) {
        s.cluesShown++;
        renderRiddle("« " + guess.trim() + " » n'est pas la bonne réponse. Voici un nouvel indice !");
      } else {
        input.focus();
      }
    }
  }

  function nextClue() {
    var s = session;
    if (s.cluesShown < currentRiddle().clues.length) {
      s.cluesShown++;
      renderRiddle();
    }
  }

  function giveUp() {
    var s = session;
    s.state = "revealed";
    s.results.push({ card: currentRiddle(), solved: false, clues: s.cluesShown });
    countAnswer();
    renderRiddle();
  }

  function nextRiddle() {
    var s = session;
    s.index++;
    s.cluesShown = 1;
    s.state = "guessing";
    renderRiddle();
  }

  function renderRiddleSummary() {
    var s = session;
    var deck = findDeck(s.deckId);
    var max = 0;
    s.cards.forEach(function (c) { max += c.clues.length; });
    var solved = s.results.filter(function (r) { return r.solved; }).length;
    var emoji = solved === s.cards.length ? "🏆" : solved > 0 ? "👏" : "💪";

    var html =
      '<div class="card" style="text-align:center">' +
      '<h1>' + emoji + ' Énigmes terminées !</h1>' +
      '<div class="score-big">' + s.points + ' / ' + max + ' pts</div>' +
      '<p class="subtitle">' + solved + ' énigme' + (solved > 1 ? 's' : '') + ' résolue' + (solved > 1 ? 's' : '') + ' sur ' + s.cards.length + '</p>' +
      '<div class="study-actions">' +
      '<button class="btn primary" onclick="App.startRiddles(\'' + deck.id + '\')">🔁 Rejouer</button>' +
      '<button class="btn ghost" onclick="App.openDeck(\'' + deck.id + '\')">Retour au paquet</button>' +
      '</div></div>' +
      '<div class="card mt"><h2>Détail</h2>';

    s.results.forEach(function (r) {
      html += '<div class="summary-line"><span>' + esc(r.card.answer) + '</span>' +
        '<span>' + (r.solved
          ? "✅ trouvé avec " + plural(r.clues, "indice") + " (+" + riddlePoints(r.card, r.clues) + ")"
          : "❌ non trouvé") + '</span></div>';
    });
    html += '</div>';
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------------- Série de jours, jokers et chapeaux ---------------- */

  var DAILY_GOAL = 10; // questions d'une séance
  var MAX_FREEZES = 2;
  var KNOWN_BOX = 3; // boîte à partir de laquelle une fiche est « sue » (deux réussites espacées)

  function defaultProgress() {
    return {
      // path : le parcours affiché ; undefined = pas encore choisi, "" = sans parcours
      paths: [], // parcours suivis
      days: {}, count: { date: "", n: 0 }, freezes: 1, best: 0,
      hat: "gavroche", exams: {},
      skipped: {}, // chapitres en pause, par paquet : { since, until }
      tours: {}, // tournée en cours, par parcours (voir « La tournée »)
      themes: {}, // thème choisi, par parcours (voir themes.js)
      missions: {}, // missions réussies, par "parcours:étape" : la date
      letters: {}, // lettres ouvertes, par "parcours:paquet" : la date (voir lettres.js)
      custom: {}, // parcours créés dans l'appli, par identifiant (voir buildPath)
      bananas: 0, // tournées finies et missions réussies
      seen: { date: "", cards: [] }, // fiches vues en séance ce jour-là, pour le Titi-tac du jour
      tacBest: 0, // record du Titi-tac du jour, en points
      ais: [] // IA allumées pour ce profil (voir AIS)
    };
  }

  // Remet d'aplomb une progression lue dans le stockage ou dans une sauvegarde.
  function sanitizeProgress(raw) {
    var p = defaultProgress();
    if (!raw || typeof raw !== "object") return p;
    Object.keys(raw.custom || {}).forEach(function (id) {
      var path = CUSTOM_ID.test(id) && buildPath(raw.custom[id]);
      if (path) p.custom[id] = path;
    });
    var known = function (id) { return typeof id === "string" && !!pathById(id, p); };
    if (raw.path === "" || known(raw.path)) p.path = raw.path;
    // Avant, un profil ne suivait qu'un parcours, dans « path ».
    (Array.isArray(raw.paths) ? raw.paths : []).concat(p.path || []).forEach(function (id) {
      if (known(id) && p.paths.indexOf(id) === -1) p.paths.push(id);
    });
    if (!p.path && p.paths.length) p.path = p.paths[0];
    Object.keys(raw.days || {}).forEach(function (d) {
      if (/^\d{4}-\d\d-\d\d$/.test(d)) p.days[d] = raw.days[d] === "freeze" ? "freeze" : "done";
    });
    if (raw.count && typeof raw.count.date === "string") p.count = { date: raw.count.date, n: Number(raw.count.n) || 0 };
    if (typeof raw.freezes === "number") p.freezes = Math.min(Math.max(Math.round(raw.freezes), 0), MAX_FREEZES);
    p.best = Math.max(Number(raw.best) || 0, 0);
    if (window.HATS.some(function (h) { return h.id === raw.hat; })) p.hat = raw.hat;
    var isDay = function (d) { return typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d); };
    Object.keys(raw.skipped || {}).forEach(function (k) {
      var pause = raw.skipped[k];
      if (!pause) return;
      // Avant la tournée, une pause n'avait pas de fin (true) : elle démarre maintenant.
      p.skipped[k] = isDay(pause.since) && isDay(pause.until) ? { since: pause.since, until: pause.until } : newPause();
    });
    Object.keys(raw.tours || {}).forEach(function (id) {
      var t = raw.tours[id];
      if (!t || !known(id)) return;
      p.tours[id] = { done: Array.isArray(t.done) ? t.done.map(String) : [], redo: !!t.redo, last: {} };
      Object.keys(t.last || {}).forEach(function (s) { p.tours[id].last[s] = String(t.last[s]); });
    });
    Object.keys(raw.themes || {}).forEach(function (id) {
      if (known(id) && window.THEMES.hasOwnProperty(raw.themes[id])) p.themes[id] = raw.themes[id];
    });
    ["missions", "letters"].forEach(function (map) {
      Object.keys(raw[map] || {}).forEach(function (k) { if (isDay(raw[map][k])) p[map][k] = raw[map][k]; });
    });
    p.bananas = Math.max(Math.round(Number(raw.bananas)) || 0, 0);
    if (raw.seen && isDay(raw.seen.date) && Array.isArray(raw.seen.cards)) p.seen = { date: raw.seen.date, cards: raw.seen.cards.map(String) };
    p.tacBest = Math.max(Math.round(Number(raw.tacBest)) || 0, 0);
    // La première version ne gardait qu'une IA, dans « ai ».
    var ais = Array.isArray(raw.ais) ? raw.ais : [raw.ai];
    p.ais = Object.keys(AIS).filter(function (id) { return ais.indexOf(id) !== -1; });
    Object.keys(raw.exams || {}).forEach(function (k) {
      var e = raw.exams[k];
      if (e && typeof e.mark === "number" && typeof e.date === "string") p.exams[k] = { mark: e.mark, best: Number(e.best) || e.mark, date: e.date };
    });
    return p;
  }

  function saveProgress() {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    saveReminderState();
  }

  function lastActiveDay(p) {
    return Object.keys((p || progress).days).sort().pop() || null;
  }

  // Jours réussis d'affilée. Un jour sauvé par un joker garde la série sans l'allonger ;
  // aujourd'hui ne casse rien tant que la journée n'est pas finie.
  function streak(p) {
    var d = todayStr(), n = 0, days = (p || progress).days;
    if (!days[d]) d = addDays(d, -1);
    while (days[d]) {
      if (days[d] === "done") n++;
      d = addDays(d, -1);
    }
    return n;
  }

  // Jours manqués depuis la dernière visite : les jokers les couvrent s'il y en a assez.
  function useFreezes() {
    var last = lastActiveDay();
    if (!last) return;
    var missed = daysBetween(last, todayStr()) - 1;
    if (missed < 1 || missed > progress.freezes) return;
    for (var i = 1; i <= missed; i++) progress.days[addDays(last, i)] = "freeze";
    progress.freezes -= missed;
    saveProgress();
  }

  // Valide la journée. Renvoie ce qui vient d'être gagné, ou null si c'était déjà fait.
  function markDay() {
    var today = todayStr();
    if (progress.days[today]) return null;
    progress.days[today] = "done";
    var n = streak(), won = { streak: n, freeze: false, hat: null };
    if (n % 7 === 0 && progress.freezes < MAX_FREEZES) { progress.freezes++; won.freeze = true; }
    if (n > progress.best) {
      progress.best = n;
      won.hat = window.HATS.filter(function (h) { return h.days === n; })[0] || null;
      if (won.hat) progress.hat = won.hat.id;
    }
    saveProgress();
    return won;
  }

  // Sans parcours, dix réponses valident la journée, quel que soit le mode de jeu.
  // Avec un parcours, seules les séances de la tournée et les épreuves le font (finishStep).
  function countAnswer() {
    var today = todayStr();
    if (progress.count.date !== today) progress.count = { date: today, n: 0 };
    progress.count.n++;
    saveProgress();
    if (progress.count.n < DAILY_GOAL || currentPath()) return null;
    var won = markDay();
    if (won && !(session && session.mode === "daily")) {
      toast(cap(currentTheme().words.done) + " : " + daysInARow(won.streak) + " !");
    }
    return won;
  }

  function daysInARow(n) {
    return n > 1 ? n + " jours d'affilée" : "premier jour";
  }

  /* ---------------- Parcours : chapitres et progression ---------------- */

  // Un parcours fourni avec le site (parcours.js) ou créé par ce profil (progress.custom).
  function pathById(id, p) {
    var custom = (p || progress).custom;
    return window.PATHS.hasOwnProperty(id) ? window.PATHS[id] : custom.hasOwnProperty(id) ? custom[id] : null;
  }

  function pathIds() {
    return Object.keys(window.PATHS).concat(Object.keys(progress.custom));
  }

  function chaptersOf(path) {
    return flatten(path.subjects.map(function (s) { return s.chapters; }));
  }

  function currentPath() {
    return progress.path ? pathById(progress.path) : null;
  }

  // Les parcours qui valident la journée : les scolaires d'abord, sinon tous ceux qu'on suit.
  function lightingPaths(p) {
    var school = p.paths.filter(function (id) { return pathById(id, p).school; });
    return school.length ? school : p.paths;
  }

  // Le parcours affiché valide-t-il la journée ?
  function lights() {
    return lightingPaths(progress).indexOf(progress.path) !== -1;
  }

  function lightingNames() {
    return lightingPaths(progress).map(function (id) { return pathById(id).name; }).join(" ou ");
  }

  // Tant que le jour n'est pas fait, on commence par un parcours qui la valide.
  function startOnLightingPath() {
    if (progress.path && !lights() && !progress.days[todayStr()]) progress.path = lightingPaths(progress)[0];
  }

  function showPath(id) {
    progress.path = id;
    saveProgress();
    if (view === "path") renderPath(); else if (view === "choice") renderChoice(); else renderToday();
  }

  // Onglets pour passer d'un parcours suivi à l'autre, et pour en ajouter un.
  function pathTabsHtml() {
    var more = view !== "choice" && progress.paths.length;
    if (progress.paths.length < 2 && !more) return "";
    return '<div class="path-tabs" role="group" aria-label="Mes parcours">' + progress.paths.map(function (id) {
      return '<button aria-pressed="' + (id === progress.path) + '" onclick="App.showPath(\'' + id + '\')">' + esc(pathById(id).name) + '</button>';
    }).join("") + (more ? '<button class="add" aria-label="Ajouter un parcours" onclick="App.addPath()">+' + (progress.paths.length < 2 ? " Ajouter un parcours" : "") + '</button>' : '') + '</div>';
  }

  // Les parcours que ce profil ne suit pas encore.
  function otherPaths() {
    return pathIds().filter(function (id) { return progress.paths.indexOf(id) === -1; });
  }

  // Le paquet d'un chapitre, retrouvé même si l'enfant l'a renommé.
  function chapterDeck(chapter) {
    return decks.filter(function (d) { return isDeckOf(d, chapter); })[0] || findDeckByName(chapter.deck);
  }

  // ref : le nom d'un paquet fourni avec le site. key : la clé d'un paquet du profil, donnée
  // quand il entre dans un parcours créé (voir chapterFor).
  function isDeckOf(deck, chapter) {
    return deck.ref === chapter.deck || deck.key === chapter.deck;
  }

  function inPath(deck) {
    return !!deck.ref || Object.keys(progress.custom).some(function (id) {
      return chaptersOf(progress.custom[id]).some(function (c) { return isDeckOf(deck, c); });
    });
  }

  function chapterOf(deck) {
    var path = currentPath(), found = null;
    if (path) path.subjects.forEach(function (s) {
      s.chapters.forEach(function (c) { if (chapterDeck(c) === deck) found = { subject: s, chapter: c }; });
    });
    return found;
  }

  function isSeen(card) {
    return !!card.srs && ((card.srs.n || 0) > 0 || card.srs.box > 1);
  }

  function isKnown(card) {
    return !!card.srs && card.srs.box >= KNOWN_BOX;
  }

  function deckStats(list) {
    var st = { total: 0, known: 0, started: 0 };
    list.forEach(function (deck) {
      if (deck) cardsOfType(deck, "classic").forEach(function (c) {
        st.total++;
        if (isKnown(c)) st.known++; else if (isSeen(c)) st.started++;
      });
    });
    return st;
  }

  function subjectStats(subject) {
    return deckStats(subject.chapters.map(chapterDeck));
  }

  /* ---------------- Thèmes ----------------
     Les dessins et les mots qui montrent la progression (voir themes.js). Chaque parcours a
     le sien ; la série, commune à tous, prend celui du parcours affiché. */

  var MAX_GROWTH = 4;

  function themeId(id, p) {
    var themes = (p || progress).themes;
    return id && themes.hasOwnProperty(id) ? themes[id] : window.DEFAULT_THEME;
  }

  function currentTheme() {
    return window.THEMES[themeId(progress.path)];
  }

  // La mascotte qui parle le jour dans ce thème.
  function host() {
    return currentTheme().host || "titi";
  }

  // Titi porte toujours son chapeau ; il le prête à Chouquette quand c'est elle qui reçoit.
  function drawTalker(who, mood) {
    return window.drawMascot(who, mood, who === "titi" || who === host() ? progress.hat : "");
  }

  function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // Le nom du parcours, dans les mots de son thème. Celui d'un parcours créé ne change pas.
  function pathTitle(path) {
    var theme = currentTheme();
    return theme.title && path.of ? theme.title + " " + path.of : path.title;
  }

  // De 0 (jamais ouvert) à 4 (tout su), en passant par un tiers puis deux tiers des fiches sues.
  function growthOf(st) {
    if (!seenCount(st)) return 0;
    if (st.known === st.total) return MAX_GROWTH;
    return st.known * 3 >= st.total * 2 ? 3 : st.known * 3 >= st.total ? 2 : 1;
  }

  // Un dessin ne recule jamais : le paquet garde le plus haut niveau atteint (grown), même si
  // une fiche ratée n'est plus sue. La barre, elle, montre où on en est vraiment.
  function deckGrowth(deck) {
    return deck ? Math.max(growthOf(deckStats([deck])), deck.grown || 0) : 0;
  }

  function keepGrowth(deck) {
    var n = deckGrowth(deck);
    if (n) deck.grown = n;
  }

  function chapterGrowth(chapter) {
    return deckGrowth(chapterDeck(chapter));
  }

  // Une matière, ou tout le parcours : la moyenne de ses chapitres. Un seul chapitre entamé
  // suffit pour quitter le niveau 0, mais il faut les avoir tous finis pour le dernier.
  function growthOfAll(chapters) {
    var sum = chapters.reduce(function (n, c) { return n + chapterGrowth(c); }, 0);
    return sum ? Math.max(Math.floor(sum / chapters.length), 1) : 0;
  }

  function growthSvg(chapters) {
    return currentTheme().chapter(growthOfAll(chapters));
  }

  /* ---------------- La tournée ----------------
     Chaque matière passe une fois par tournée, plus une séance en vrac : l'élève
     choisit l'ordre, mais ne peut pas en sauter une. */

  var MIX = "mix"; // l'étape « en vrac »
  var PAUSE_DAYS = 21;

  // done : étapes faites ; redo : reprise pour un contrôle déjà utilisée ;
  // last : dernier chapitre travaillé dans chaque matière.
  function tour() {
    var id = progress.path;
    if (!progress.tours[id]) progress.tours[id] = { done: [], redo: false, last: {} };
    return progress.tours[id];
  }

  function newPause(since) {
    return { since: since || todayStr(), until: addDays(todayStr(), PAUSE_DAYS) };
  }

  // Pas de pause dans un parcours par étapes, même si le paquet est en pause dans un autre.
  function isPaused(chapter) {
    var pause = !currentPath().ordered && progress.skipped[chapter.deck];
    return !!pause && pause.until > todayStr();
  }

  function activeChapters(subject) {
    return subject.chapters.filter(function (c) { return !isPaused(c) && !isLocked(c); });
  }

  /* Parcours par étapes (ordered) : pas de tournée, les chapitres s'ouvrent dans l'ordre. */

  // Un paquet vidé de ses fiches n'a plus rien à découvrir ; un paquet absent, si.
  function isDiscovered(chapter) {
    var deck = chapterDeck(chapter), st = deckStats([deck]);
    return !!deck && seenCount(st) === st.total;
  }

  // Le premier chapitre qui reste à découvrir : { subject, chapter }, ou null si tout est vu.
  function currentStage() {
    var found = null;
    currentPath().subjects.some(function (s) {
      var c = s.chapters.filter(function (c) { return !isDiscovered(c); })[0];
      if (c) found = { subject: s, chapter: c };
      return !!c;
    });
    return found;
  }

  function pathChapters() {
    return chaptersOf(currentPath());
  }

  // Un chapitre déjà entamé reste ouvert, même si on ajoute une fiche à un chapitre d'avant.
  function isLocked(chapter) {
    if (!currentPath().ordered) return false;
    var at = currentStage(), all = pathChapters();
    return !!at && all.indexOf(chapter) > all.indexOf(at.chapter) && !seenCount(deckStats([chapterDeck(chapter)]));
  }

  function isStageDone(subject) {
    return subject.chapters.every(isDiscovered);
  }

  function missionKey(subject) {
    return progress.path + ":" + subject.id;
  }

  // La mission d'une étape découverte, pas encore faite.
  function pendingMission() {
    return currentPath().subjects.filter(function (s) { return s.mission && isStageDone(s) && !progress.missions[missionKey(s)]; })[0] || null;
  }

  /* Les lettres : le récit d'un parcours (voir lettres.js). */

  var LAST_LETTER = "fin";

  // Les lettres arrivées, dans l'ordre : celles des chapitres ouverts, puis la dernière quand tout est vu.
  // chapter : null pour la dernière, rangée avec la dernière étape.
  function letters() {
    var all = window.LETTERS[progress.path], list = [];
    if (!all) return list;
    currentPath().subjects.forEach(function (s) {
      s.chapters.forEach(function (c, i) { list.push({ id: c.deck, subject: s, index: i, chapter: c }); });
    });
    list.push({ id: LAST_LETTER, subject: list[list.length - 1].subject, chapter: null });
    list.forEach(function (l, i) {
      l.n = i + 1;
      l.letter = all[l.id];
      l.read = !!progress.letters[letterKey(l.id)];
    });
    return list.filter(function (l) { return l.letter && (l.chapter ? !isLocked(l.chapter) : !currentStage()); });
  }

  function letterKey(id) {
    return progress.path + ":" + id;
  }

  // Tant que sa lettre n'est pas ouverte, un chapitre ne donne aucune fiche.
  function isSealed(chapter) {
    var all = window.LETTERS[progress.path];
    return !!all && !!all[chapter.deck] && !progress.letters[letterKey(chapter.deck)];
  }

  function unreadLetter() {
    return letters().filter(function (l) { return !l.read; })[0] || null;
  }

  function stepsLeft() {
    var done = tour().done;
    return currentPath().subjects.filter(function (s) { return activeChapters(s).length; })
      .map(function (s) { return s.id; }).concat(MIX)
      .filter(function (id) { return done.indexOf(id) === -1; });
  }

  function stepName(id) {
    return id === MIX ? "En vrac" : findSubject(id).name;
  }

  function seenCount(st) {
    return st.known + st.started;
  }

  // Chapitres proposés dans une matière : ceux qui ne sont pas entièrement découverts,
  // puis ceux qui ne sont pas encore sus, sans reprendre deux fois de suite le même.
  function openChapters(subject) {
    if (currentPath().ordered) return activeChapters(subject);
    var list = activeChapters(subject), last = tour().last[subject.id];
    var fresh = list.filter(function (c) {
      var deck = chapterDeck(c), st = deckStats([deck]);
      return !deck || seenCount(st) < st.total;
    });
    if (fresh.length) return fresh;
    var shaky = list.filter(function (c) { var st = deckStats([chapterDeck(c)]); return st.known < st.total; });
    var others = shaky.filter(function (c) { return c.deck !== last; });
    return others.length ? others : shaky.length ? shaky : list;
  }

  // Le premier élément au plus petit score.
  function lowest(list, score) {
    return list.reduce(function (best, x) { return score(x) < score(best) ? x : best; });
  }

  // Une fiche jamais vue, ou arrivée à sa date : y répondre compte pour la suite.
  function isOpenCard(card) {
    return !isSeen(card) || card.srs.due <= todayStr();
  }

  function hasWork(items) {
    return items.some(function (it) { return isOpenCard(it.card); });
  }

  // Combien de fiches utiles aujourd'hui. Un chapitre dont le paquet n'est pas encore là
  // est tout entier à découvrir.
  function chapterWork(chapter) {
    var deck = chapterDeck(chapter);
    return deck ? deckItems(deck).filter(function (it) { return isOpenCard(it.card); }).length : DAILY_GOAL;
  }

  function subjectWork(subject) {
    return Math.max.apply(null, [0].concat(activeChapters(subject).map(chapterWork)));
  }

  // D'abord ce qui peut nourrir une séance, puis ce qui a encore un peu à donner, sinon tout.
  function usefulFirst(list, work) {
    var rich = list.filter(function (x) { return work(x) >= THEME_NEW; });
    var some = rich.length ? rich : list.filter(work);
    return some.length ? some : list;
  }

  // Pour qui veut continuer une fois la journée validée : { label, note, call }, ou null
  // s'il n'y a plus rien à découvrir ni à revoir aujourd'hui.
  function moreToDo() {
    var path = currentPath(), five = { label: "Encore cinq questions", call: "startDaily(5)" };
    if (!path) return hasWork(flatten(dailySubjects())) ? five : null;
    // La lettre d'abord : tant qu'elle est fermée, son chapitre ne donne aucune fiche.
    var mail = unreadLetter();
    if (mail) return { label: "Ouvrir la lettre", note: mail.letter.envelope, call: "openLetter(" + mail.n + ")" };
    if (!path.subjects.some(subjectWork)) return null;
    var step = advisedStep(), chapter = step.chapter;
    if (path.ordered && !chapter) return five; // tout est découvert : il reste des révisions
    if (chapter && !subjectWork(findSubject(step.id))) {
      if (stepsLeft().indexOf(MIX) === -1) return five;
      step = { id: MIX };
      chapter = null;
    }
    var n = path.ordered ? 0 : stepsLeft().length;
    return {
      label: "Continuer : " + (path.ordered ? chapter.name : chapter ? stepName(step.id) : "en vrac"),
      note: path.ordered ? "Dix questions" : n > 1 ? "Encore " + n + " étapes avant la banane" : "Dernière étape avant la banane",
      call: "startStep('" + step.id + "'" + (chapter ? "," + findSubject(step.id).chapters.indexOf(chapter) : "") + ")"
    };
  }

  // Plus rien d'utile aujourd'hui : on le dit, au lieu de faire tourner les mêmes fiches.
  function restLine() {
    var next = flatten(dailySubjects()).map(function (it) { return it.card.srs.due; }).sort()[0];
    return "Plus rien de neuf pour aujourd'hui." + (next ? " Les prochaines fiches reviennent " + humanDelay(todayStr(), next) + "." : "");
  }

  // Les boutons de la suite, à la fin d'une séance et sur l'accueil.
  function moreHtml() {
    var more = moreToDo();
    return (more ? '<button class="big-btn soft" onclick="App.' + more.call + '">' + escFr(more.label) + (more.note ? '<small>' + escFr(more.note) + '</small>' : '') + '</button>'
      : '<p class="lamp-note">' + escFr(restLine()) + '</p>') + todayTacHtml();
  }

  // Ce que la mascotte conseille : la matière la moins vue, puis le chapitre entamé le moins su.
  // Ce qui n'a plus rien d'utile aujourd'hui passe après le reste.
  function advisedStep() {
    if (currentPath().ordered) {
      var at = currentStage();
      return at ? { id: at.subject.id, chapter: at.chapter } : { id: MIX };
    }
    var left = stepsLeft();
    var subjects = currentPath().subjects.filter(function (s) { return left.indexOf(s.id) !== -1; });
    if (!subjects.length) return { id: MIX };
    subjects = usefulFirst(subjects, subjectWork);
    var subject = lowest(subjects, function (s) { var st = subjectStats(s); return st.total ? seenCount(st) / st.total : 0; });
    var open = usefulFirst(openChapters(subject), chapterWork);
    var begun = open.filter(function (c) { return seenCount(deckStats([chapterDeck(c)])) > 0; });
    var chapter = lowest(begun.length ? begun : open, function (c) { var st = deckStats([chapterDeck(c)]); return st.total ? st.known / st.total : 0; });
    return { id: subject.id, chapter: chapter };
  }

  // "tour" : fait avancer la tournée ; "redo" : la reprise pour un contrôle ;
  // "bonus" : ne compte que pour les fiches.
  function stepKind(id, chapter, test) {
    if (currentPath().ordered) {
      var at = currentStage();
      return id === MIX || !at || at.chapter === chapter ? "tour" : "bonus";
    }
    var counts = stepsLeft().indexOf(id) !== -1 && (!chapter || openChapters(findSubject(id)).indexOf(chapter) !== -1);
    return counts ? "tour" : test && !tour().redo ? "redo" : "bonus";
  }

  // Étape réussie : elle est cochée, et la journée est validée si le parcours le permet (lights).
  function finishStep(step) {
    if (step.kind === "bonus") return;
    if (!currentPath().ordered) tickTour(step);
    step.finished = true;
    if (lights()) session.won = markDay();
    saveProgress();
  }

  function tickTour(step) {
    var t = tour();
    if (t.done.indexOf(step.id) === -1) t.done.push(step.id);
    if (step.chapter) t.last[step.id] = step.chapter.deck;
    if (step.kind === "redo") t.redo = true;
    if (!stepsLeft().length) {
      t.done = [];
      t.redo = false;
      progress.bananas++;
      session.tourDone = true;
    }
  }

  // Barre à deux tons : fiches sues, puis fiches commencées.
  function masteryBar(st) {
    var pct = function (n) { return st.total ? n / st.total * 100 : 0; };
    return '<div class="mastery"><i class="known" style="width:' + pct(st.known) + '%"></i>' +
      '<i class="started" style="width:' + pct(st.started) + '%"></i></div>';
  }

  // Prépare les paquets de ces chapitres : garde ceux du profil avec leur progression, prend les
  // autres dans bundled (un parcours reçu) ou les télécharge. En cas d'échec, rien n'est changé.
  function installDecks(chapters, bundled) {
    var given = function (c) { return (bundled || []).filter(function (d) { return isDeckOf(d, c); })[0]; };
    var files = [];
    chapters.forEach(function (c) {
      if (c.file && !chapterDeck(c) && !given(c) && files.indexOf(c.file) === -1) files.push(c.file);
    });
    return Promise.all(files.map(loadExample)).then(function (loaded) {
      chapters.forEach(function (c) {
        var deck = chapterDeck(c), gift = given(c);
        if (deck && gift) mergeCards(deck, gift);
        if (!deck) {
          deck = gift || (c.file && sanitizeDeck(loaded[files.indexOf(c.file)].filter(function (d) { return d.name === c.deck; })[0]));
          if (!deck) return;
          if (findDeckByName(deck.name)) deck.name += " (importé)";
          decks.push(deck);
        }
        if (c.file) deck.ref = c.deck;
        deck.srsMode = "leitner";
        ensureSrs(deck);
      });
      save();
    });
  }

  // Les paquets d'un fichier du dossier exemples/.
  function loadExample(file) {
    return fetch("exemples/" + file).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (data) { return data.decks; });
  }

  // Met à jour un paquet déjà là : les fiches connues gardent leur progression, les nouvelles
  // s'ajoutent, et aucune n'est retirée.
  function mergeCards(deck, incoming) {
    var same = function (a, b) { return a.type === b.type && (a.type === "riddle" ? a.answer === b.answer : a.question === b.question); };
    incoming.cards.forEach(function (card) {
      var old = deck.cards.filter(function (c) { return same(c, card); })[0];
      if (!old) { deck.cards.push(card); return; }
      if (card.type === "riddle") { old.clues = card.clues; return; }
      copyCard(old, card);
    });
  }

  // Remplace le contenu d'une fiche sans toucher à sa progression.
  function copyCard(old, card) {
    ["question", "answer", "accept", "wrong", "hint", "explanation", "say", "sig"].forEach(function (k) {
      if (card[k] === undefined) delete old[k]; else old[k] = card[k];
    });
  }

  /* ---------------- Corrections des fiches fournies ----------------
     Une fiche corrigée dans exemples/ arrive aussi chez ceux qui ont déjà le parcours. « sig » est
     l'empreinte de la fiche telle que le site l'a fournie. Tant que le contenu lui correspond, le
     joueur n'y a pas touché : on peut le remplacer. Sinon c'est sa version, et elle reste. */

  var bundled = {}; // paquets fournis relus sur le site, par fichier
  var bundledAsked = {}; // jour où chaque fichier a été demandé

  function cardSig(card) {
    var parts = [card.question, card.answer, card.wrong || [], card.hint || "", card.explanation || ""];
    if (card.accept) parts.push(card.accept); // seulement s'il y en a : les empreintes d'avant restent valables
    if (card.say) parts.push(card.say);
    var text = JSON.stringify(parts), h = 5381;
    for (var i = 0; i < text.length; i++) h = (h * 33 ^ text.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  // Les paquets de ce profil qui viennent d'un parcours, suivi ou non, avec leur fichier d'origine.
  function bundledDecks() {
    var names = [], list = [];
    pathIds().forEach(function (id) {
      chaptersOf(pathById(id)).forEach(function (c) {
        if (!c.file || names.indexOf(c.deck) !== -1) return;
        names.push(c.deck);
        var deck = chapterDeck(c);
        if (deck) list.push({ deck: deck, name: c.deck, file: c.file });
      });
    });
    return list;
  }

  // À chaque passage par l'accueil ; chaque fichier est relu une fois par jour.
  function loadFixes() {
    applyFixes();
    if (!window.fetch) return;
    var today = todayStr();
    bundledDecks().forEach(function (b) {
      if (bundledAsked[b.file] === today) return;
      bundledAsked[b.file] = today;
      loadExample(b.file).then(function (list) {
        bundled[b.file] = {};
        list.forEach(function (raw) {
          bundled[b.file][raw.name] = flatten(raw.cards.map(function (c) {
            var card = sanitizeDeck({ name: raw.name, cards: [c] }).cards[0];
            if (!card || card.type !== "classic") return [];
            card.sig = cardSig(card);
            return [{ card: card, was: [].concat(c.was || []), since: c.since || 0 }];
          }));
        });
        // Pas pendant une séance : la fiche affichée changerait sous les yeux du joueur.
        if (view === "today") applyFixes();
      }).catch(function () {
        delete bundledAsked[b.file]; // on réessaiera au prochain passage par l'accueil
      });
    });
  }

  // since : la version du site où une fiche a été ajoutée à un paquet existant. Le paquet du joueur
  // retient la dernière reçue : une fiche qu'il supprime ensuite ne revient pas.
  function applyFixes() {
    var changed = false;
    bundledDecks().forEach(function (b) {
      var had = b.deck.since || 0;
      ((bundled[b.file] || {})[b.name] || []).forEach(function (source) {
        var find = function (questions) {
          return b.deck.cards.filter(function (c) { return c.type === "classic" && questions.indexOf(c.question) !== -1; })[0];
        };
        // was : l'ancienne question, quand c'est elle qu'on a corrigée.
        var card = source.card, old = find([card.question]) || find(source.was);
        if (source.since > had) {
          b.deck.since = Math.max(b.deck.since || 0, source.since);
          changed = true;
          if (!old) b.deck.cards.push(Object.assign({}, card, { id: uid() }));
        }
        if (!old || old.sig === card.sig) return;
        var sig = cardSig(old);
        // Sans empreinte, on ne sait pas qui a changé la fiche : on n'y touche que si elle est identique.
        if (sig !== card.sig && sig !== old.sig) return;
        copyCard(old, card);
        changed = true;
      });
    });
    if (changed) save();
  }

  // Suit un parcours et l'affiche. Renvoie true s'il s'ajoute à d'autres.
  function followPath(id) {
    var added = progress.paths.indexOf(id) === -1;
    if (added) progress.paths.push(id);
    progress.path = id;
    saveProgress();
    // Demande au navigateur de ne pas effacer la progression tout seul.
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    renderToday();
    return added && progress.paths.length > 1;
  }

  function joinPath(id) {
    var path = pathById(id);
    if (!path) return;
    installDecks(chaptersOf(path)).then(function () {
      if (followPath(id)) toast("Parcours ajouté : " + path.name + ". Passe de l'un à l'autre en haut de l'écran.");
    }).catch(function () {
      toast("Impossible de charger le parcours. Vérifie ta connexion.");
    });
  }

  // Un chapitre sans paquet : nouveau dans le parcours, ou supprimé par le joueur. On le prend, puis on continue.
  function fetchChapter(chapter, then) {
    installDecks([chapter]).then(function () {
      if (chapterDeck(chapter)) then(); else renderToday();
    }).catch(function () {
      toast("Impossible de charger le chapitre. Vérifie ta connexion.");
    });
  }

  // Commence, reprend ou arrête un parcours. Arrêter ne touche ni aux paquets ni à la tournée.
  function togglePath(id) {
    var y = window.scrollY;
    if (progress.paths.indexOf(id) === -1) {
      // Repris : il garde son thème. Un parcours réservé aux adultes redemande toujours l'âge.
      if (progress.themes[id] && !pathById(id).adult && pathWork(id).any) joinPath(id); else renderThemes(id);
      return;
    }
    progress.paths = progress.paths.filter(function (p) { return p !== id; });
    if (progress.path === id) progress.path = progress.paths[0] || "";
    saveProgress();
    renderPaths();
    window.scrollTo(0, y);
  }

  function leavePath() {
    progress.paths = [];
    progress.path = "";
    saveProgress();
    renderToday();
  }

  // Prochaine échéance de tous les parcours suivis ; days = 0 pendant l'épreuve.
  function nextMilestone() {
    var today = todayStr(), list = [];
    progress.paths.forEach(function (id) {
      var path = pathById(id);
      [path.exam, path.goal].forEach(function (x) {
        if (x && x.end && x.end >= today) list.push({ path: id, name: x.name, when: x.when, days: Math.max(daysBetween(today, x.start), 0), isExam: x === path.exam });
      });
    });
    return list.sort(function (a, b) { return a.days - b.days; })[0] || null;
  }

  function milestoneText(m) {
    return m.days ? m.name + " dans " + plural(m.days, "jour") : "C'est la semaine du " + m.name.toLowerCase();
  }

  /* ---------------- Ce que disent les mascottes ---------------- */

  // Au hasard, mais jamais deux fois de suite la même réplique.
  var lastLine = "";
  function pickLine(lines) {
    var others = lines.filter(function (l) { return l !== lastLine; });
    lastLine = others.length ? others[Math.floor(Math.random() * others.length)] : lines[0];
    return lastLine;
  }

  // Qui parle sur l'accueil, et pour dire quoi. Le soir, Chouquette prend le relais.
  function mascotToday() {
    var hour = new Date().getHours(), night = hour >= 20 || hour < 6;
    var n = streak(), today = todayStr(), m = nextMilestone();
    var who = night ? "chouquette" : host(), says = currentTheme().lines;
    var say = function (line) { return line.replace("{n}", plural(n, "jour")); };
    if (progress.days[today]) {
      return night
        ? { who: who, mood: "asleep", text: pickLine(says.asleep) }
        : { who: who, mood: "proud", text: pickLine(says.proud) };
    }
    if (progress.days[addDays(today, -1)] === "freeze") {
      return { who: who, mood: "happy", text: says.freeze };
    }
    if (!n && lastActiveDay()) {
      return { who: who, mood: who === "titi" ? "sulky" : "happy", text: pickLine(says.away) };
    }
    if (night) {
      return { who: who, mood: "happy", text: n ? say(pickLine(says.night)) : says.firstNight };
    }
    if (m && !m.days) {
      return { who: who, mood: "proud", text: "C'est la semaine du " + m.name.toLowerCase() + ". Respire. Tu en sais plus que tu crois." };
    }
    var left = currentPath() && !currentPath().ordered ? stepsLeft() : [];
    if (left.length === 1) {
      return { who: who, mood: "proud", text: left[0] === MIX ? says.lastMix : says.lastStep.replace("{step}", stepName(left[0])) };
    }
    if (!n) return { who: who, mood: "happy", text: says.first };
    var lines = says.any.slice();
    if (progress.path === "brevet") {
      lines.push("Thalès a appelé. Il demande si tu te souviens de lui.", "Le brevet ne sait pas encore ce qui l'attend.");
    }
    if (progress.path === "sixieme") {
      lines.push("Ulysse a mis dix ans à rentrer chez lui. Toi, dix questions et tu es arrivé.", "Romulus a commencé avec trois cabanes. Commence avec dix questions.");
    }
    if (progress.path === "cinquieme") {
      lines.push("Charlemagne t'attend. Il a dit : « Dix questions, et que ça saute. »", "Un chevalier ne saute pas son entraînement. Un ouistiti, si, mais de branche en branche.");
    }
    if (progress.path === "quatrieme") {
      lines.push("Pythagore t'attend au coin. L'angle est droit, tu ne peux pas le rater.", who === "titi" ? "J'ai voulu me couronner moi-même, comme Napoléon. Le chapeau était trop grand." : "Titi a voulu se couronner lui-même, comme Napoléon. Le chapeau était trop grand.");
    }
    if (currentPath() && currentPath().custom) lines.push(says.custom);
    if (progress.path === "informatique") {
      lines.push(who === "titi" ? "J'ai tapé rm banane. Je le regrette déjà." : "Titi a tapé rm banane. Il le regrette déjà.", "Dans un terminal, un ouistiti se déplace de branche en branche. Avec cd.");
    }
    if (progress.path === "philo") {
      lines.push(who === "titi" ? "Je pense, donc je mange. Descartes a dû oublier la fin." : "Titi dit : « Je pense, donc je mange. » Descartes n'avait pas prévu ça.", "Socrate savait qu'il ne savait rien. Il manquait juste dix questions.");
    }
    if (progress.path === "biais") {
      lines.push(who === "titi" ? "Moi, des biais ? Aucun. J'ai vérifié tout seul, et je suis d'accord avec moi." : "Titi n'a aucun biais. Il a vérifié tout seul, et il est d'accord avec lui.", "Tu penses en avoir pour deux minutes. C'est l'erreur de planification. Compte-en cinq.");
    }
    if (progress.path === "vietnamien") {
      lines.push(who === "titi" ? "J'ai voulu commander un phở. J'ai raté le ton : on m'a indiqué une rue." : "Titi a voulu commander un phở. Il a raté le ton : on lui a indiqué une rue.", "« Mười câu hỏi » : dix questions. Tu vois, ça commence à se lire tout seul.");
    }
    if (progress.path === "tennis") {
      lines.push(who === "titi" ? "Mon revers est à deux mains et une queue." : "Titi s'entraîne à l'amortie. Avec une banane, ça s'entend.", "Dix questions, premier service. Tu as droit à deux balles.");
    }
    if (progress.path === "foot") {
      lines.push(who === "titi" ? "Je joue gardien. Cinq membres, si on compte la queue." : "Titi joue gardien. Il arrête tout, sauf les bananes.", "Dix questions, et tu rentres au vestiaire. Pas de prolongation.");
    }
    if (progress.path === "vin") {
      lines.push(who === "titi" ? "On m'a confié une grappe pour la démonstration. J'ai mangé la démonstration." : "J'ai confié une grappe à Titi pour la démonstration. Il a mangé la démonstration.", "« Long en bouche » : ça marche aussi pour la banane.");
    }
    return { who: who, mood: "happy", text: say(pickLine(lines)) };
  }

  /* ---------------- Vue : aujourd'hui ---------------- */

  // Le dessin d'un jour : réussi, sauvé par un joker, ou pas encore fait.
  function daySvg(state) {
    return currentTheme().day(state === "done" ? "lit" : state === "freeze" ? "frozen" : "off");
  }

  function bananaSvg() {
    return '<svg class="banana" viewBox="0 0 40 40" aria-hidden="true">' +
      '<path d="M8 7C8 24 17 34 34 33C37 33 37 29 34 28C24 27 17 20 14 6Z" fill="#ffc93c" stroke="#c9921a" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M7 7L9 3L14 3L14 7Z" fill="#7a5a14"/></svg>';
  }

  // Où en est la tournée, sur l'accueil.
  function tourHtml() {
    if (currentPath().ordered) return stageHtml();
    var left = stepsLeft(), done = tour().done, lit = progress.days[todayStr()] === "done"; // journée validée : tout est ouvert
    var steps = currentPath().subjects.map(function (s) { return s.id; }).concat(MIX)
      .filter(function (id) { return left.indexOf(id) !== -1 || done.indexOf(id) !== -1; });
    return '<section class="card"><div class="row spread"><h2>Ta tournée</h2>' + bananasHtml() + '</div><ul class="tour">' +
      steps.map(function (id) {
        var ok = left.indexOf(id) === -1;
        return '<li><button' + (ok ? ' class="done"' + (lit ? '' : ' disabled') : '') + ' onclick="App.' + (id === MIX ? "startStep" : "openChoice") + '(\'' + id + '\')">' +
          (ok ? '<span aria-hidden="true">✓</span> ' : '') + esc(stepName(id)) + (ok ? '<span class="sr-only"> : fait</span>' : '') + '</button></li>';
      }).join("") + '</ul><p class="hint">Touche une matière pour commencer. Chacune passe une fois, dans l\'ordre que tu veux. À la fin, une banane pour Titi. ' +
      'Seules ces séances et les épreuves comptent pour ' + currentTheme().words.today + ' ; le reste, c\'est du bonus.</p></section>';
  }

  function bananasHtml() {
    return progress.bananas ? '<span class="bananas">' + bananaSvg() + plural(progress.bananas, "banane") + '</span>' : '';
  }

  // Où en est un parcours par étapes, sur l'accueil : l'étape en cours, puis la mission qui attend.
  function stageHtml() {
    var subjects = currentPath().subjects, at = currentStage(), subject = at ? at.subject : subjects[subjects.length - 1], todo = pendingMission();
    return letterCardHtml() + '<section class="card"><div class="row spread"><h2>' + (subjects.length > 1 ? "Étape " + (subjects.indexOf(subject) + 1) + " sur " + subjects.length + (subject.label === "" ? "" : " : " + esc(subject.name)) : esc(subject.name)) + '</h2>' + bananasHtml() + '</div><ul class="tour">' +
      subject.chapters.map(function (c, i) {
        var ok = isDiscovered(c), later = !ok && isLocked(c);
        return '<li><button' + (ok ? ' class="done"' : later ? ' class="later" disabled' : '') + ' onclick="App.openChapter(\'' + subject.id + '\',' + i + ')">' + (ok ? '<span aria-hidden="true">✓</span> ' : '') + esc(c.name) +
          '<span class="sr-only"> : ' + (ok ? "découvert" : later ? "à venir" : "en cours") + '</span></button></li>';
      }).join("") + '</ul><p class="hint">Les chapitres s\'ouvrent un par un : chacun prépare le suivant. ' + (subject.mission ? "À la fin de l\'étape, une mission à faire en vrai." : "") + '</p></section>' +
      (todo ? '<section class="card milestone"><div><h2>Mission : ' + esc(todo.mission.name) + '</h2><p>' + esc(todo.name) + ", c'est découvert. " + (todo.mission.parent ? "À faire avec un parent" : "À faire en vrai") + ", " + esc(todo.mission.time) + '.</p></div>' +
        '<button class="btn primary" onclick="App.openMission(\'' + todo.id + '\')">Voir la mission</button></section>' : '');
  }

  function envelopeSvg(read) {
    return '<svg class="envelope" viewBox="0 0 48 36" aria-hidden="true">' + (read
      ? '<path d="M3 14L24 2L45 14V33H3Z" fill="#a7a0ea"/><path d="M9 8H39V26H9Z" fill="#fffaf0"/><path d="M14 13H34M14 18H28" stroke="#a7a0ea" stroke-width="2" stroke-linecap="round"/><path d="M3 14L24 27L45 14V33H3Z" fill="#dcd8fb"/>'
      : '<path d="M3 3H45V33H3Z" fill="#fffaf0"/><path d="M3 33L19 17M45 33L29 17" stroke="#dcc9a6" stroke-width="2"/><path d="M3 3L24 21L45 3" fill="#fbe6c6" stroke="#dcc9a6" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="20" r="6" fill="#dc2626"/>') + '</svg>';
  }

  // Une lettre attend, sur l'accueil.
  function letterCardHtml() {
    var mail = unreadLetter();
    return mail ? '<section class="card milestone mail">' + envelopeSvg(false) + '<div><h2>Une lettre est arrivée</h2><p>' + escFr(mail.letter.envelope) + '</p></div>' +
      '<button class="btn primary" onclick="App.openLetter(' + mail.n + ')">Ouvrir</button></section>' : '';
  }

  // Une pause arrive au bout : Titi demande si le chapitre a été vu en classe.
  function pauseQuestionHtml() {
    var html = "", today = todayStr();
    currentPath().subjects.forEach(function (s) {
      s.chapters.forEach(function (c, i) {
        var pause = progress.skipped[c.deck];
        if (!pause || pause.until > today) return;
        html += '<section class="card milestone"><div><h2>Vu en classe ?</h2><p>' + esc(s.name + ", " + c.name) + ' était en pause depuis le ' + dayMonth(pause.since) + '.</p></div>' +
          '<div class="row"><button class="btn primary" onclick="App.answerPause(\'' + s.id + '\',' + i + ',true)">Oui, on y va</button>' +
          '<button class="btn" onclick="App.answerPause(\'' + s.id + '\',' + i + ',false)">Pas encore</button></div></section>';
      });
    });
    return html;
  }

  function sceneHtml(talk) {
    return '<div class="hero-scene">' + currentTheme().scene() + '<div class="talk"><p class="bubble">' + esc(talk.text) + '</p>' +
      drawTalker(talk.who, talk.mood) + '</div></div>';
  }

  // Le grand bouton du jour : l'image du thème, puis ce qui se passe vraiment.
  function actHtml() {
    return cap(currentTheme().words.act) + '<small>Dix questions' + (currentPath() && !currentPath().ordered ? ", sur la matière de ton choix" : "") + '</small>';
  }

  function explainJokers() {
    toast("Un joker sauve ta série quand tu rates un jour. Tu en gagnes un tous les 7 jours d'affilée, et tu peux en garder " + MAX_FREEZES + ".");
  }

  function renderToday() {
    session = null;
    useFreezes();
    if (progress.path === undefined) { renderWelcome(); return; }
    loadDetails();
    loadFixes();
    enter("today");
    var path = currentPath(), today = todayStr(), done = !!progress.days[today], n = streak(), aside = path && !lights(), words = currentTheme().words;
    var names = ["D", "L", "M", "M", "J", "V", "S"];

    var html = pathTabsHtml() + '<section class="hero">' + sceneHtml(mascotToday()) + '<div class="hero-main">' +
      '<div class="row spread"><h1>' + (n ? n > 1 ? n + " jours d'affilée" : "1 jour, c'est parti" : words.start) + '</h1>' +
      '<button class="freezes" onclick="App.explainJokers()">' + (progress.freezes ? plural(progress.freezes, "joker") + " en poche" : "Plus de joker") + '</button></div>' +
      '<div class="week">';
    for (var i = -6; i <= 0; i++) {
      var d = addDays(today, i), state = progress.days[d];
      html += '<div class="day' + (i ? "" : " now") + '">' +
        daySvg(state) +
        '<span>' + names[parseDate(d).getDay()] + '</span></div>';
    }
    html += '</div>' + (aside
      ? '<button class="big-btn" onclick="App.openChoice()">Dix questions : ' + esc(path.name) + '</button>' +
        (done ? todayTacHtml() : '<p class="lamp-note">' + waitingLine() + '</p>')
      : done
      ? moreHtml() +
        (path ? '<button class="link-btn" onclick="App.openChoice()">Choisir un chapitre</button>' : '')
      : '<button class="big-btn" onclick="App.' + (path ? "openChoice" : "startDaily") + '()">' + actHtml() + '</button>') +
      '</div></section>';

    html += installHtml();

    if (path) {
      html += pauseQuestionHtml();
      var m = nextMilestone();
      if (m && m.path === progress.path) {
        var exam = m.isExam && examToday(path);
        html += '<section class="card milestone"><div><h2>' + esc(milestoneText(m)) + '</h2>' +
          '<p>' + (exam ? "Aujourd'hui : " + esc(exam.name) + "." : esc(m.when) + "." + (m.isExam ? " Une épreuve par matière, notée sur 20." : "")) + '</p></div>' +
          (exam ? '<button class="btn primary" onclick="App.openExam(\'' + exam.id + '\')">Passer l\'épreuve</button>'
            : '<button class="btn" onclick="App.openPath()">Voir le parcours</button>') + '</section>';
      }
      html += tourHtml() + '<section class="card"><h2>Ce que tu sais vraiment</h2>';
      path.subjects.forEach(function (s) {
        var st = subjectStats(s);
        html += '<div class="subject-line"><span>' + esc(s.name) + '</span>' + masteryBar(st) +
          '<span class="counter">' + st.known + " sur " + st.total + '</span></div>';
      });
      html += '<p class="hint">Une fiche est sue quand tu l\'as réussie deux fois sans aide, à quelques jours d\'écart. Après, certaines reviennent sans les choix : à toi d\'écrire. La partie pâle de la barre montre les fiches commencées.</p></section>';
    } else {
      html += '<section class="card"><h2>Tes paquets</h2><p>La séance du jour pioche dans tous tes paquets de fiches.</p>' +
        '<div class="row mt"><button class="btn" onclick="App.openDecks()">Voir mes fiches</button>' +
        '<button class="btn" onclick="App.choosePath()">Choisir un parcours</button></div></section>';
    }
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // Dans un parcours qui ne valide pas la journée : celui ou ceux qui le font.
  function waitingLine() {
    var words = currentTheme().words;
    return esc(cap(words.today) + (words.feminine ? ", elle" : ", lui") + ", attend " + lightingNames() + ".");
  }

  function examToday(path) {
    return path.subjects.filter(function (s) { return s.examDay === todayStr(); })[0] || null;
  }

  function parseDate(str) {
    var p = str.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function dayMonth(str) {
    return parseDate(str).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  }

  /* ---------------- Vue : choix de la séance ---------------- */

  // openId : matière dépliée. test : reprise pour un contrôle, où tout est ouvert.
  function renderChoice(openId, test) {
    var path = currentPath();
    if (!path) { renderToday(); return; }
    session = null;
    enter("choice", openId, test);
    if (path.ordered) { renderStages(openId); return; }
    var left = stepsLeft(), lit = progress.days[todayStr()] === "done", free = lit || test, flag = test ? ",true" : "";

    var html = pathTabsHtml() + '<section class="street choice"><div class="choice-intro"><h1>' + (test ? "Tu as un contrôle ?" : lit ? "On continue ?" : "On travaille quoi ?") + '</h1><p>' +
      (test ? "Choisis la matière et le chapitre : tout est ouvert. Ça marche une fois par tournée."
        : lit ? cap(currentTheme().words.done) + " : choisis ce que tu veux."
        : "Une matière faite revient à la prochaine tournée.") + '</p>';
    if (!free) html += adviceHtml();
    html += '</div><div class="steps">';
    path.subjects.forEach(function (s) {
      var done = left.indexOf(s.id) === -1, shut = done && !free, open = !shut && s.id === openId, st = subjectStats(s);
      html += '<button class="chapter" aria-expanded="' + open + '"' + (shut ? " disabled" : "") + ' onclick="App.openChoice(' + (open ? "null" : "'" + s.id + "'") + flag + ')">' +
        growthSvg(s.chapters) + '<span class="chapter-name">' + esc(s.name) + '</span>' + masteryBar(st) +
        '<span class="chapter-count">' + (done ? "✓ fait" : st.known + " sur " + st.total) + '</span></button>';
      if (open) html += choiceChaptersHtml(s, free, flag);
    });
    if (!test) {
      var mixed = left.indexOf(MIX) === -1;
      html += '<button class="chapter"' + (mixed && !free ? " disabled" : "") + ' onclick="App.startStep(\'' + MIX + '\')">' + growthSvg(chaptersOf(path)) +
        '<span class="chapter-name">En vrac</span><span class="chapter-note">' + (mixed ? "✓ Fait" : "Dix questions de toutes les matières") + '</span></button>';
    }
    html += '</div>';
    if (test) html += '<button class="link-btn" onclick="App.openChoice()">Revenir à la tournée</button>';
    else if (!free && !tour().redo) html += '<button class="link-btn" onclick="App.openChoice(null,true)">J\'ai un contrôle bientôt</button>';
    showChoice(html);
  }

  // Le choix d'un parcours par étapes : on avance, ou on revient sur un chapitre déjà ouvert.
  function renderStages(openId) {
    var subjects = currentPath().subjects, begun = subjects.some(function (s) { return seenCount(subjectStats(s)); });
    var html = pathTabsHtml() + '<section class="street choice"><div class="choice-intro"><h1>On avance ?</h1><p>Chaque chapitre prépare le suivant. Tu peux toujours revenir en arrière.</p>' + adviceHtml() + '</div><div class="steps">';
    subjects.forEach(function (s) {
      var shut = !activeChapters(s).length, open = !shut && s.id === openId, st = subjectStats(s);
      html += '<button class="chapter" aria-expanded="' + open + '"' + (shut ? " disabled" : "") + ' onclick="App.openChoice(' + (open ? "null" : "'" + s.id + "'") + ')">' +
        growthSvg(s.chapters) + '<span class="chapter-name">' + esc(stageTitle(currentPath(), s)) + '</span>' + masteryBar(st) +
        '<span class="chapter-count">' + (shut ? "à venir" : st.known + " sur " + st.total) + '</span></button>';
      if (open) html += choiceChaptersHtml(s, false, "");
    });
    if (begun) {
      html += '<button class="chapter" onclick="App.startStep(\'' + MIX + '\')">' + growthSvg(pathChapters()) +
        '<span class="chapter-name">En vrac</span><span class="chapter-note">Des révisions de partout, et la suite du chapitre en cours</span></button>';
    }
    showChoice(html + '</div>');
  }

  function adviceHtml() {
    var advice = advisedStep(), at = advice.chapter ? findSubject(advice.id).chapters.indexOf(advice.chapter) : 0;
    return '<button class="path-choice advice" onclick="App.startStep(\'' + advice.id + '\',' + at + ')">' + drawTalker(host(), "happy") +
      '<span class="advice-text"><span>' + cap(host()) + ' conseille</span><strong>' + esc(advice.chapter ? advice.chapter.name : "Tout en vrac") + '</strong><span>' +
      esc(advice.chapter ? stepName(advice.id) : "Dix questions de " + (currentPath().ordered ? "toutes les étapes" : "toutes les matières")) + '</span></span></button>';
  }

  function showChoice(html) {
    appEl.innerHTML = html + '</section>';
    var shown = document.querySelector('.steps [aria-expanded="true"]');
    if (!shown) { window.scrollTo(0, 0); return; }
    shown.focus({ preventScroll: true });
    shown.nextSibling.scrollIntoView({ block: "nearest" });
  }

  function choiceChaptersHtml(subject, free, flag) {
    var open = openChapters(subject), closed = false, ordered = currentPath().ordered;
    var html = '<div class="step-chapters">' + subject.chapters.map(function (c, i) {
      var st = deckStats([chapterDeck(c)]), seen = seenCount(st), paused = isPaused(c), ok = open.indexOf(c) !== -1;
      if (!ok && !paused) closed = true;
      var state = paused ? "en pause" : ordered && !ok ? "à venir" : !seen ? "nouveau" : seen < st.total ? seen + " vues sur " + st.total : st.known + " sues sur " + st.total;
      return '<button' + (ok || free ? "" : " disabled") + ' onclick="App.startStep(\'' + subject.id + '\',' + i + flag + ')"><strong>' + esc(c.name) + '</strong><span>' + state + '</span></button>';
    }).join("");
    if (closed && !free) html += '<p>' + (ordered ? "Les chapitres grisés s'ouvriront un par un, dans l'ordre."
      : "Les chapitres grisés sont déjà parcourus : Titi te les fait réviser dans les autres séances.") + '</p>';
    return html + '</div>';
  }

  /* ---------------- Vue : choix du parcours ---------------- */

  function renderWelcome() {
    session = null;
    enter("welcome");
    // Avant tout sur iPhone : l'appli installée ne partage pas sa progression avec Safari.
    var html = installHtml() + '<section class="hero tall">' +
      sceneHtml({ who: "titi", mood: "proud", text: "Salut ! Moi, c'est Titi. Dis-moi où tu vas, je connais le chemin." }) +
      '<div class="hero-main"><h1>Choisis ton parcours</h1><div class="path-list">';
    html += pathChoicesHtml(pathIds());
    html += '</div><p class="lamp-note">Commence par un seul. Tu pourras en ajouter d\'autres ensuite.</p><button class="link-btn" onclick="App.editPath()">Créer mon propre parcours</button><button class="link-btn" onclick="App.leavePath()">Sans parcours, juste mes fiches</button>' +
      (progress.path !== undefined ? '<button class="link-btn" onclick="App.openPaths()">Gérer mes parcours</button>' : '') + '</div></section>';
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function pathChoicesHtml(ids) {
    return ids.map(function (id) {
      var p = pathById(id);
      return '<button class="path-choice" onclick="App.openThemes(\'' + id + '\')"><strong>' + esc(p.name) + '</strong><span>' + escFr(p.summary) + '</span></button>';
    }).join("");
  }

  // Un parcours de plus, à côté de ceux qu'on suit déjà.
  function renderAddPath() {
    session = null;
    enter("add-path");
    appEl.innerHTML = '<section class="hero tall">' + sceneHtml({ who: "titi", mood: "proud", text: "Encore un parcours ? J'adore. Je garde les autres au chaud." }) +
      '<div class="hero-main"><h1>Ajouter un parcours</h1><p>Il s\'ajoute à ' + progress.paths.map(function (id) { return esc(pathById(id).name); }).join(" et ") +
      '. Rien ne s\'arrête et rien ne s\'efface.</p><div class="path-list">' + pathChoicesHtml(otherPaths()) +
      '<button class="path-choice" onclick="App.editPath()"><strong>Créer un parcours</strong><span>Avec les paquets que tu veux, dans l\'ordre que tu veux.</span></button></div><button class="link-btn" onclick="App.back()">Annuler</button></div></section>';
    window.scrollTo(0, 0);
  }

  /* ---------------- Vue : choix du thème ---------------- */

  // Avant de suivre un parcours, juste après l'avoir créé, ou plus tard pour en changer.
  // back : où revenir ensuite, "path" (l'onglet Parcours) ou l'accueil.
  function renderThemes(id, back) {
    var path = pathById(id), followed = progress.paths.indexOf(id) !== -1, current = themeId(id);
    if (!path || (path.adult && !followed && !confirmAdult(path.name))) return;
    session = null;
    enter("themes", id, back);
    var html = '<section class="street"><h1>' + (back === "path" ? "Changer de thème" : "Choisis ton thème") + '</h1><p>' + esc(path.name) +
      ' : ' + (back === "path" ? "tes progrès ne bougent pas, seuls les dessins et les mots changent." : "comment veux-tu voir tes progrès ? Tu pourras changer quand tu veux.") + '</p><div class="themes">';
    Object.keys(window.THEMES).forEach(function (t) {
      var theme = window.THEMES[t], on = followed && back === "path" && t === current;
      html += '<button class="path-choice theme"' + (back === "path" ? ' aria-pressed="' + on + '"' : '') + ' onclick="App.setTheme(\'' + id + '\',\'' + t + '\',\'' + (back || "") + '\')">' +
        '<span class="theme-steps">' + theme.day("lit") + [0, 1, 2, 3, 4].map(theme.chapter).join("") + '</span>' +
        '<strong>' + esc(theme.name) + '</strong><span>' + esc(theme.summary) + '</span>' + (on ? '<span class="theme-on">✓ Ton thème actuel</span>' : '') + '</button>';
    });
    appEl.innerHTML = html + '</div><button class="link-btn" onclick="App.' + (back !== "path" && followed ? 'goHome()">Plus tard' : 'back()">Annuler') + '</button></section>';
    window.scrollTo(0, 0);
  }

  function setTheme(id, theme, back) {
    progress.themes[id] = theme;
    if (progress.paths.indexOf(id) === -1) { joinPath(id); return; }
    saveProgress();
    if (back === "path") renderPath(); else renderToday();
  }

  /* ---------------- Séance du jour ---------------- */

  // Fiches candidates, regroupées par matière (ou par paquet s'il n'y a pas de parcours).
  function dailySubjects() {
    var path = currentPath();
    var groups = path
      ? path.subjects.map(function (s) { return activeChapters(s).filter(function (c) { return !isSealed(c); }).map(chapterDeck); })
      : decks.map(function (d) { return [d]; });
    return groups.map(function (list) { return flatten(list.map(deckItems)); });
  }

  function flatten(lists) {
    return [].concat.apply([], lists);
  }

  function deckItems(deck) {
    if (!deck) return [];
    ensureSrs(deck);
    return cardsOfType(deck, "classic").map(function (c) { return { card: c, deckId: deck.id }; });
  }

  // due : à revoir, les moins bien sues d'abord ; later : vues, à revoir plus tard ;
  // fresh : jamais vues, dans l'ordre du paquet.
  function sortItems(items) {
    var today = todayStr(), due = [], later = [], fresh = [];
    items.forEach(function (it) {
      (!isSeen(it.card) ? fresh : it.card.srs.due <= today ? due : later).push(it);
    });
    var byDue = function (a, b) { return a.card.srs.due < b.card.srs.due ? -1 : a.card.srs.due > b.card.srs.due ? 1 : 0; };
    return {
      due: shuffle(due).sort(function (a, b) { return a.card.srs.box - b.card.srs.box || byDue(a, b); }),
      later: shuffle(later).sort(byDue),
      fresh: fresh
    };
  }

  // Séance en vrac : six révisions pour quatre nouvelles fiches, prises dans les matières
  // les moins vues. S'il en manque, on avance sur les prochaines révisions.
  function pickDaily(groups, n) {
    var all = sortItems(flatten(groups)), news = [];
    var lists = shuffle(groups).map(function (g) { return { fresh: sortItems(g).fresh, total: g.length }; });
    while (news.length < n) {
      lists = lists.filter(function (l) { return l.fresh.length; });
      if (!lists.length) break;
      news.push(lowest(lists, function (l) { return -l.fresh.length / l.total; }).fresh.shift());
    }
    var nNew = Math.min(news.length, Math.max(Math.ceil(n * 0.4), n - all.due.length));
    var picked = all.due.slice(0, n - nNew).concat(news.slice(0, nNew));
    return shuffle(picked.concat(all.later.slice(0, n - picked.length)));
  }

  // Séance à thème : le chapitre d'abord, puis trois révisions d'ailleurs, pour que rien
  // ne s'oublie. Dosage réglé par simulation : tout le brevet est vu avant mars si on
  // travaille quatre jours sur cinq.
  var THEME_NEW = 5, THEME_REVIEWS = 3;

  function pickTheme(subject, deck, n) {
    var own = subject.chapters.map(chapterDeck).filter(Boolean).map(function (d) { return d.id; });
    var theme = sortItems(deckItems(deck));
    var others = sortItems(flatten(dailySubjects()).filter(function (it) { return it.deckId !== deck.id; }));
    var nTheme = n - Math.min(THEME_REVIEWS, others.due.length);
    var nNew = Math.min(theme.fresh.length, Math.max(THEME_NEW, nTheme - theme.due.length));
    var main = theme.due.slice(0, nTheme - nNew).concat(theme.fresh.slice(0, nNew));
    others.due.forEach(function (it) { it.aside = true; });
    // Chapitre trop court : on entame le suivant, dans la même matière ou dans l'ordre des étapes.
    var ordered = currentPath().ordered;
    var next = ordered ? followingFresh(deck).slice(0, nTheme - main.length) : others.fresh.filter(function (it) { return own.indexOf(it.deckId) !== -1; });
    main = main.concat(theme.later.slice(0, nTheme - main.length - (ordered ? next.length : 0)));
    return shuffle(main).concat((ordered ? next.concat(others.due) : others.due.concat(next)).concat(others.later).slice(0, n - main.length));
  }

  // Parcours par étapes : les fiches jamais vues du chapitre qui suit.
  function followingFresh(deck) {
    var all = pathChapters(), next = all[all.map(chapterDeck).indexOf(deck) + 1], after = next && !isSealed(next) && chapterDeck(next);
    return after ? sortItems(deckItems(after)).fresh : [];
  }

  // Sans parcours, ou en bonus une fois la journée validée.
  function startDaily(n) {
    beginSession(pickDaily(dailySubjects(), n || DAILY_GOAL), null);
  }

  // Une étape de la tournée : un chapitre d'une matière, ou la séance en vrac.
  function startStep(id, index, test) {
    if (id === MIX) {
      beginSession(pickDaily(dailySubjects(), DAILY_GOAL), { id: MIX, kind: stepKind(MIX) });
      return;
    }
    var subject = findSubject(id), chapter = subject.chapters[index], deck = chapterDeck(chapter);
    if (!deck) { fetchChapter(chapter, function () { startStep(id, index, test); }); return; }
    if (test) delete progress.skipped[chapter.deck]; // contrôle prévu : il a été vu en classe
    // La lettre d'abord : son bouton ramène ici.
    var mail = letters().filter(function (l) { return l.chapter === chapter && !l.read; })[0];
    if (mail) { renderLetter(mail.n); return; }
    beginSession(pickTheme(subject, deck, DAILY_GOAL), { id: id, chapter: chapter, kind: stepKind(id, chapter, test) });
  }

  function beginSession(items, step) {
    if (!items.length) { toast("Aucune fiche à réviser. Ajoute un paquet ou un chapitre."); return; }
    items.forEach(function (it) { it.counts = isOpenCard(it.card); });
    var at = currentPath() && currentPath().ordered ? currentStage() : null;
    session = {
      mode: "daily", step: step, stage: at, items: items, index: 0, planned: items.length,
      score: 0, learned: 0, missed: 0, won: null, tourDone: false,
      growth: currentPath() ? pathChapters().map(chapterGrowth) : []
    };
    save();
    openDaily();
  }

  function openDaily() {
    var s = session;
    if (s.index >= s.items.length) { renderDailyEnd(); return; }
    var item = s.items[s.index], card = item.card;
    s.choices = isQuizCard(card) ? shuffle([card.answer].concat(shuffle(card.wrong).slice(0, 3))) : null;
    s.picked = null;
    s.revealed = false;
    // Sans filet : une fiche déjà sue s'écrit, sans les choix. Ratée, elle se retente de la même façon.
    s.typed = window.canType(card) && (item.retry ? item.typed : isKnown(card));
    s.dare = s.typed ? pickLine(currentTheme().lines.dare) : "";
    s.guess = "";
    s.nudge = ""; // « presque » : une deuxième chance, une seule
    s.helped = false; // un indice ou les choix : la fiche ne montera pas de boîte
    s.good = null; // null tant qu'on n'a pas répondu
    renderDaily();
  }

  // Texte français échappé, avec les espaces insécables qui évitent un « ? » seul en début de ligne
  // et les nombres coupés (1 000). Une terminaison comme -ment reste aussi d'un seul tenant.
  function escFr(s) {
    return esc(s).replace(/ ([;:!?»%€])/g, "\u00a0$1").replace(/« /g, "«\u00a0")
      .replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0")
      .replace(/(^|[\s(])(-[a-zà-ÿ]{1,8})(?![a-zà-ÿ-])/g, '$1<span class="whole">$2</span>');
  }

  function answersHtml(choices, picked, answer, handler) {
    var html = '<div class="answers">';
    choices.forEach(function (choice, i) {
      var cls = "", tag = "";
      if (answer !== null) {
        if (choice === answer) { cls = " good"; tag = "Bonne réponse"; }
        else if (i === picked) { cls = " bad"; tag = "Ta réponse"; }
      } else if (i === picked) cls = " picked";
      html += '<button class="answer-btn' + cls + '" data-choice onclick="App.' + handler + '(' + i + ')"' + (answer !== null ? " disabled" : "") + '>' +
        '<span>' + escFr(choice) + '</span>' + (tag ? '<small>' + tag + '</small>' : '') + '</button>';
    });
    return html + '</div>';
  }

  function renderDaily() {
    view = "daily";
    var s = session, item = s.items[s.index], card = item.card, answered = s.good !== null;
    var deck = findDeck(item.deckId), at = chapterOf(deck);
    var label = item.retry ? "On la retente" : (s.typed ? "Sans filet : " : item.aside ? "Révision éclair : " : "") + (at ? at.subject.name + ", " + at.chapter.name : deck.name);

    var html = '<div class="session"><div class="session-top">' +
      '<button class="close-btn" aria-label="Quitter la séance" onclick="App.back()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button>' +
      '<div class="session-bar"><i style="width:' + ((s.index + (answered ? 1 : 0)) / s.items.length * 100) + '%"></i></div>' +
      '<span class="counter">' + (s.index + 1) + " sur " + s.items.length + '</span></div>' +
      '<p class="session-label">' + esc(label) + '</p><h1 class="session-question">' + escFr(card.question) + '</h1>';

    if (s.typed) {
      html += answered ? answersHtml((s.good || !s.guess ? [] : [s.guess]).concat(card.answer), 0, card.answer, "") : typedHtml(card);
    } else if (s.choices) {
      html += answersHtml(s.choices, s.picked, answered ? card.answer : null, "answerDaily");
    } else if (s.revealed) {
      html += '<div class="flip-answer">' + escFr(card.answer) + '</div>';
    }

    if (answered) {
      html += '<div class="verdict ' + (s.good ? "good" : "bad") + '"><div class="verdict-head">' +
        (s.good ? drawTalker(host(), "proud") : drawTalker("chouquette", "happy")) +
        '<strong>' + esc(s.line) + '</strong></div>' +
        (card.explanation ? '<p>' + escFr(card.explanation) + '</p>' : '') +
        (s.good && s.helped && item.counts ? '<p>Avec un coup de pouce : on la revoit ' + humanDelay(todayStr(), card.srs.due) + ', pour voir si tu la sais sans.</p>' : '') +
        helpHtml(card, s.good ? card.answer : s.typed ? s.guess || null : s.choices ? s.choices[s.picked] : null) +
        '<button class="big-btn blue" id="daily-next" onclick="App.nextDaily()">' + (s.index + 1 < s.items.length ? "Continuer" : "Terminer la séance") + '</button></div>';
    } else if (s.typed) {
      html += typedFootHtml(card);
    } else if (!s.choices) {
      html += '<div class="session-foot">' + (s.revealed
        ? '<button class="btn danger" onclick="App.gradeDaily(false)">Je ne savais pas</button><button class="btn success" onclick="App.gradeDaily(true)">Je savais</button>'
        : '<button class="big-btn blue" id="daily-next" onclick="App.revealDaily()">Voir la réponse</button>') + '</div>';
    } else if (card.hint) {
      html += '<div class="session-foot">' + (s.hintShown === s.index
        ? '<p class="quiz-hint">' + escFr(card.hint) + '</p>'
        : '<button class="btn" onclick="App.showDailyHint()">Un indice ?</button>') + '</div>';
    }
    appEl.innerHTML = html + '</div>';
    var next = document.getElementById("daily-next");
    if (next) { next.focus({ preventScroll: true }); if (answered) next.scrollIntoView({ block: "nearest" }); }
    else window.scrollTo(0, 0);
    var input = document.getElementById("typed");
    if (input) { input.focus({ preventScroll: true }); input.setSelectionRange(s.guess.length, s.guess.length); }
  }

  // Le champ à remplir ou, si l'appli ne sait pas juger la réponse, les deux à comparer.
  function typedHtml(card) {
    var s = session;
    if (s.revealed) {
      return '<div class="compare"><p><small>Ta réponse</small>' + escFr(s.guess) + '</p><p><small>La réponse attendue</small>' + escFr(card.answer) + '</p></div>' +
        '<p class="compare-ask">Est-ce que ça veut dire la même chose ?</p>';
    }
    // Pas de correcteur : il soufflerait la réponse.
    return '<form class="typed" onsubmit="App.submitDaily();return false"><div class="dare">' + drawTalker(host(), "happy") + '<span>' + esc(s.dare) + '</span></div>' +
      '<div class="guess-row"><input type="text" id="typed" aria-label="Ta réponse" aria-describedby="typed-note" placeholder="Écris ta réponse" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" value="' + esc(s.guess) + '">' +
      '<button class="btn primary">Valider</button></div>' +
      '<p class="typed-note' + (s.nudge ? ' nudge' : '') + '" id="typed-note" role="status">' + (s.nudge ? escFr(s.nudge) : "Majuscules et accents ne comptent pas.") + '</p></form>';
  }

  function typedFootHtml(card) {
    var hint = card.hint && session.hintShown === session.index;
    return '<div class="session-foot">' + (session.revealed
      ? '<button class="btn danger" onclick="App.gradeDaily(false)">Non, pas vraiment</button><button class="btn success" onclick="App.gradeDaily(true)">Oui, c\'est pareil</button>'
      : (hint ? '<p class="quiz-hint">' + escFr(card.hint) + '</p>' : card.hint ? '<button class="btn" onclick="App.showDailyHint()">Un indice ?</button>' : '') +
        (session.choices ? '<button class="btn" onclick="App.showDailyChoices()">Voir les choix</button>' : '<button class="btn" onclick="App.gradeDaily(false)">Je ne sais pas</button>')) + '</div>';
  }

  function submitDaily() {
    var s = session, input = document.getElementById("typed");
    s.guess = input.value.trim();
    if (!s.guess) { input.focus(); return; }
    var found = window.checkTyped(s.items[s.index].card, s.guess);
    if (found === "good" || found === "bad") { gradeDaily(found === "good"); return; }
    if (found !== "maybe" && !s.nudge) s.nudge = found === "near" ? "Presque ! Il y a une ou deux lettres à changer." : s.guess + " quoi ? Il manque quelque chose.";
    else s.revealed = true;
    renderDaily();
  }

  function showDailyChoices() {
    session.typed = false;
    session.helped = true;
    renderDaily();
  }

  function showDailyHint() {
    var input = document.getElementById("typed");
    if (input) session.guess = input.value;
    session.hintShown = session.index;
    session.helped = true;
    renderDaily();
  }

  function revealDaily() {
    session.revealed = true;
    renderDaily();
  }

  function answerDaily(i) {
    var s = session;
    if (s.good !== null) return;
    s.picked = i;
    gradeDaily(s.choices[i] === s.items[s.index].card.answer);
  }

  function gradeDaily(good) {
    var s = session, item = s.items[s.index], card = item.card;
    if (s.good !== null) return;
    s.good = good;
    if (item.retry) {
      s.line = good ? pickLine(["Et voilà, rattrapée.", "Tu vois, ça rentre."]) : "Elle est coriace. On la revoit demain.";
    } else {
      var lines = currentTheme().lines;
      s.line = pickLine(!good ? lines.bad : s.typed && !s.helped ? lines.dared : lines.good);
      var knew = isKnown(card);
      // Une fiche réussie en avance ne monte pas de boîte : il faut un vrai délai.
      if (!good || item.counts) applyLeitner(card, good, s.helped);
      if (!knew && isKnown(card)) s.learned++;
      if (good) s.score++;
      else { s.missed++; s.items.push({ card: card, deckId: item.deckId, retry: true, typed: s.typed }); }
      save();
      if (progress.seen.date !== todayStr()) progress.seen = { date: todayStr(), cards: [] };
      if (progress.seen.cards.indexOf(card.id) === -1) progress.seen.cards.push(card.id);
      s.won = countAnswer() || s.won;
      // Validée dès la dernière question prévue, avant les fiches à retenter.
      if (s.step && s.index === s.planned - 1) finishStep(s.step);
    }
    renderDaily();
  }

  function nextDaily() {
    if (session.good === null) return;
    session.index++;
    openDaily();
  }

  function renderDailyEnd() {
    view = "daily-end";
    var s = session;
    var path = currentPath();
    if (!path) s.won = markDay() || s.won;
    var n = streak(), won = s.won, lit = progress.days[todayStr()] === "done", words = currentTheme().words;
    var aside = path && !lights();
    var left = path && !path.ordered && s.step && s.step.kind !== "bonus" ? stepsLeft() : [];
    var hasCounted = s.items.some(function (it) { return it.counts; });
    var say = s.score + (s.score > 1 ? " bonnes réponses" : " bonne réponse") + " sur " + s.planned + "." +
      (s.learned ? " " + plural(s.learned, "fiche") + " de plus que tu sais vraiment." : "") +
      (s.missed ? (s.missed > 1 ? " Les ratées reviennent demain." : " La ratée revient demain.") : "") +
      (hasCounted ? "" : " C'était de l'entraînement : ces fiches étaient déjà à jour, elles avanceront quand elles reviendront.");
    var tourLine = s.tourDone ? "Tournée finie : une banane pour Titi !"
      : left.length ? stepName(s.step.id) + ", c'est fait. Il reste : " + left.map(stepName).join(", ") + "."
      : s.stage ? stageLine(s.stage)
      : !lit && !aside ? "C'était du bonus : " + words.today + " attend toujours sa séance." : "";
    var mission = path && path.ordered ? pendingMission() : null, mail = path ? unreadLetter() : null;
    var lampLine = lit ? "" : aside ? waitingLine() : s.stage ? esc("C'était du bonus : " + words.today + " attend le chapitre en cours.") : "";
    var nextHat = window.HATS.filter(function (h) { return h.days > progress.best; })[0];
    var hatLine = won && won.hat ? won.hat.name + " : gagné !"
      : nextHat ? "Encore " + plural(nextHat.days - n, "jour") + " pour " + nextHat.name.charAt(0).toLowerCase() + nextHat.name.slice(1)
      : "Tu as gagné tous les chapeaux.";

    appEl.innerHTML = '<section class="hero end"><div class="end-scene">' + currentTheme().scene() + daySvg(progress.days[todayStr()]) +
      drawTalker(host(), "proud") + '</div><div class="hero-main">' +
      '<h1>' + (won ? n > 1 ? n + " jours d'affilée" : words.first : "Encore une de faite") + '</h1><p>' + esc(say) + '</p>' +
      (won && won.freeze ? '<p>Sept jours de suite : tu gagnes un joker.</p>' : '') +
      growthHtml() +
      (tourLine ? '<p class="tour-line">' + (s.tourDone ? bananaSvg() : "") + '<span>' + esc(tourLine) + '</span></p>' : '') +
      (lampLine ? '<p>' + lampLine + '</p>' : '') +
      (mail && !lit ? '<div class="hats-panel"><strong>Une lettre est arrivée</strong><p>' + escFr(mail.letter.envelope) + '</p><div class="row"><button class="btn" onclick="App.openLetter(' + mail.n + ')">Ouvrir</button></div></div>' : '') +
      (mission ? '<div class="hats-panel"><strong>Mission : ' + esc(mission.mission.name) + '</strong><div class="row"><button class="btn" onclick="App.openMission(\'' + mission.id + '\')">Voir la mission</button></div></div>' : '') +
      '<div class="hats-panel"><strong>' + esc(hatLine) + '</strong>' + hatsHtml(3) + '</div>' +
      (remindersSupported() && !remindersOn() && Notification.permission !== "denied"
        ? '<div class="hats-panel"><strong>Je te préviens demain ?</strong><div class="row">' + REMINDER_HOURS.map(function (h) {
          return '<button class="btn" onclick="App.enableReminders(' + h + ')">À ' + h + ' h</button>';
        }).join("") + '</div></div>'
        : '') +
      (lit ? '<button class="big-btn" onclick="App.goHome()">Fini pour aujourd\'hui</button>' +
        moreHtml() + otherPathsHtml()
        : '<button class="big-btn" onclick="App.lightUp()">' + actHtml() + '</button>' +
        '<button class="link-btn" onclick="App.goHome()">Plus tard</button>') + '</div></section>';
    window.scrollTo(0, 0);
  }

  // Les chapitres dont le dessin a changé pendant la séance.
  function growthHtml() {
    var theme = currentTheme(), before = session.growth, html = "";
    if (before.length) pathChapters().forEach(function (c, i) {
      var n = chapterGrowth(c);
      if (n > before[i]) html += '<div class="grown">' + theme.chapter(n) + '<span><strong>' + (n === MAX_GROWTH ? theme.words.full : theme.words.grown) + '</strong>' + esc(c.name) + '</span></div>';
    });
    return html;
  }

  // Ce qui a avancé dans un parcours par étapes. before : le chapitre en cours au début de la séance.
  function stageLine(before) {
    var at = currentStage(), st = deckStats([chapterDeck(before.chapter)]);
    if (at && at.chapter === before.chapter) return "Encore " + plural(st.total - seenCount(st), "fiche") + " à découvrir dans « " + before.chapter.name + " ».";
    return "Chapitre découvert : " + before.chapter.name + ". " + (!at ? "Tu as fait tout le chemin !"
      : at.subject === before.subject ? "Le suivant : " + at.chapter.name + "." : "Étape suivante : " + (at.subject.label === "" ? at.chapter.name : at.subject.name) + ".");
  }

  function otherPathsHtml() {
    return progress.paths.filter(function (id) { return id !== progress.path; }).map(function (id) {
      return '<button class="link-btn" onclick="App.continueWith(\'' + id + '\')">Continuer avec ' + esc(pathById(id).name) + '</button>';
    }).join("");
  }

  function continueWith(id) {
    progress.path = id;
    saveProgress();
    renderChoice();
  }

  // max : n'affiche que les chapeaux autour du prochain à gagner.
  function hatsHtml(max) {
    var hats = window.HATS, next = 0;
    while (next < hats.length && hats[next].days <= progress.best) next++;
    if (max) hats = hats.slice(Math.min(Math.max(next - 1, 0), hats.length - max)).slice(0, max);
    return '<div class="hats">' + hats.map(function (h) {
      var got = h.days <= progress.best;
      var inner = window.drawMascot("titi", got ? "happy" : "asleep", h.id) + '<span>' + (got ? h.name : plural(h.days, "jour")) + '</span>';
      if (max) return '<div class="hat' + (got ? "" : " locked") + '">' + inner + '</div>';
      return '<button class="hat' + (got ? "" : " locked") + (h.id === progress.hat ? " on" : "") + '"' + (got ? "" : " disabled") +
        ' onclick="App.wearHat(\'' + h.id + '\')">' + inner + '</button>';
    }).join("") + '</div>';
  }

  /* ---------------- Vue : parcours ---------------- */

  var pathSubject = null; // matière affichée dans le parcours

  function examKey(subject) {
    return progress.path + ":" + subject.id;
  }

  function formatMark(n) {
    return String(n).replace(".", ",") + "/20";
  }

  function shortDate(str) {
    return parseDate(str).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }

  function renderPath(subjectId) {
    session = null;
    var path = currentPath();
    if (!path) { renderWelcome(); return; }
    enter("path");
    pathSubject = subjectId || pathSubject;
    var stage = path.ordered && currentStage();
    var subject = findSubject(pathSubject) || (stage ? stage.subject : path.subjects[0]);

    var html = pathTabsHtml() + '<section class="street"><h1>' + esc(pathTitle(path)) + '</h1>' +
      '<p>' + (path.ordered ? "Les chapitres s\'ouvrent dans l\'ordre. " : "") + esc(currentTheme().words.rule) + '</p><div class="street-links"><button class="link-btn" onclick="App.openThemes(\'' + progress.path + '\',\'path\')">Changer de thème</button><button class="link-btn" onclick="App.openPaths()">Gérer mes parcours</button></div>';
    if (path.subjects.length > 1) html += '<div class="subject-tabs">' + path.subjects.map(function (s) {
      return '<button aria-pressed="' + (s === subject) + '" onclick="App.openPath(\'' + s.id + '\')">' + esc(path.ordered ? stageTitle(path, s) : s.name) + '</button>';
    }).join("") + '</div>';
    html += '<div class="chapters">';
    subject.chapters.forEach(function (c, i) {
      var deck = chapterDeck(c), st = deckStats([deck]), skipped = isPaused(c), locked = isLocked(c);
      html += '<button class="chapter' + (skipped ? " skipped" : "") + '"' + (locked ? " disabled" : "") + ' onclick="App.openChapter(\'' + subject.id + '\',' + i + ')">' +
        growthSvg([c]) +
        '<span class="chapter-name">' + esc(c.name) + '</span>' + (deck ? masteryBar(st) : '<span></span>') +
        '<span class="chapter-count">' + (!deck ? "à ajouter" : skipped ? "en pause" : locked ? "à venir" : st.known + " sur " + st.total) + '</span></button>';
    });
    html += '</div>';
    html += lettersHtml(subject);
    if (subject.mission) html += missionCardHtml(subject);
    var last = progress.exams[examKey(subject)];
    if (!path.ordered || (isStageDone(subject) && pickExam(subject).length >= EXAM_MIN)) html += '<div class="exam-card"><div><h2>' + esc(path.exam.name) + " : " + esc(subject.name) + '</h2><p>' +
      (subject.examDay ? "Prévu " + shortDate(subject.examDay) + "." : esc(path.exam.when) + ".") +
      (last ? " Dernière note : <strong>" + formatMark(last.mark) + "</strong>, meilleure : <strong>" + formatMark(last.best) + "</strong>." : "") +
      '</p></div><button class="big-btn" onclick="App.openExam(\'' + subject.id + '\')">' + (last ? "Repasser l'épreuve" : "Voir l'épreuve") + '</button></div>';
    if (path.goal) html += '<div class="street-end"><strong>' + esc(path.goal.name) + '</strong><span>' + esc(path.goal.when) + '</span></div>';
    if (path.custom) html += '<div class="row mt"><button class="btn" onclick="App.editPath(\'' + progress.path + '\')">Modifier ce parcours</button></div>';
    if (path.next) html += '<div class="street-end"><strong>Bientôt</strong><span>' + esc(path.next) + '</span></div>';
    appEl.innerHTML = html + '</section>' + pausesHtml();
    // Sur un téléphone, les onglets débordent : on amène l'étape affichée à l'écran.
    var tab = document.querySelector('.subject-tabs [aria-pressed="true"]');
    if (tab) tab.scrollIntoView({ inline: "center", block: "nearest" });
    window.scrollTo(0, 0);
  }

  /* ---------------- Lettres : le récit d'un parcours ---------------- */

  function lettersHtml(subject) {
    var mine = letters().filter(function (l) { return l.subject === subject; });
    return mine.length ? '<div class="letters"><h2>Les lettres</h2>' + mine.map(function (l) {
      return '<button onclick="App.openLetter(' + l.n + ')">' + envelopeSvg(l.read) + '<span><strong>Lettre ' + l.n + '</strong>' + (l.read ? escFr(l.letter.title) : "À ouvrir") + '</span></button>';
    }).join("") + '</div>' : '';
  }

  function renderLetter(n) {
    var path = currentPath(), l = path && letters().filter(function (l) { return l.n === n; })[0];
    if (!l) { renderPath(); return; }
    session = null;
    enter("letter", n);
    if (!l.read) {
      progress.letters[letterKey(l.id)] = todayStr();
      saveProgress();
    }
    var last = l.subject.mission;
    appEl.innerHTML = '<button class="btn ghost small" onclick="App.openPath(\'' + l.subject.id + '\')">← ' + esc(pathTitle(path)) + '</button>' +
      '<article class="card letter mt"><p class="session-label">Lettre ' + l.n + '</p><h1>' + escFr(l.letter.title) + '</h1>' +
      l.letter.text.map(function (t) { return '<p>' + escFr(t) + '</p>'; }).join("") +
      (l.letter.sign ? '<div class="letter-sign"><strong>' + esc(l.letter.sign) + '</strong>' + drawTalker("chouquette", "happy") + '</div>' : '') +
      '<p class="letter-ps"><strong>P.-S.</strong> ' + escFr(l.letter.ps) + '</p></article>' +
      '<div class="row mt">' + (l.chapter
        ? '<button class="big-btn blue" onclick="App.startStep(\'' + l.subject.id + '\',' + l.index + ')">Dix questions : ' + esc(l.chapter.name) + '</button>'
        : last ? '<button class="big-btn blue" onclick="App.openMission(\'' + l.subject.id + '\')">Voir la mission</button>' : '') + '</div>';
    window.scrollTo(0, 0);
  }

  /* ---------------- Missions : la pratique, à la fin d'une étape ---------------- */

  function missionCardHtml(subject) {
    var m = subject.mission, open = activeChapters(subject).length, date = progress.missions[missionKey(subject)];
    return '<div class="exam-card"><div><h2>Mission : ' + esc(m.name) + '</h2><p>' +
      (date ? "Réussie le " + dayMonth(date) + "." : !open ? "Elle s'ouvre avec l'étape." : esc(m.goal)) + '</p></div>' +
      (open ? '<button class="big-btn" onclick="App.openMission(\'' + subject.id + '\')">Voir la mission</button>' : '') + '</div>';
  }

  function renderMission(subjectId) {
    var path = currentPath(), subject = findSubject(subjectId), m = subject && subject.mission;
    if (!m) { renderPath(); return; }
    session = null;
    enter("mission", subjectId);
    var date = progress.missions[missionKey(subject)];
    appEl.innerHTML = '<button class="btn ghost small" onclick="App.openPath(\'' + subject.id + '\')">← ' + esc(pathTitle(path)) + '</button>' +
      '<section class="card mission mt"><p class="session-label">Mission de l\'étape ' + (path.subjects.indexOf(subject) + 1) + " : " + esc(subject.name) + '</p><h1>' + esc(m.name) + '</h1>' +
      '<p class="subtitle">' + escFr(m.goal) + '</p><p><strong>Durée :</strong> ' + esc(m.time) + '.<br><strong>Matériel :</strong> ' + esc(m.need) + '.</p>' +
      (isStageDone(subject) ? '' : '<p class="hint">Il te reste des fiches à découvrir dans cette étape : la mission sera plus facile après.</p>') +
      '<ol>' + m.steps.map(function (step) {
        return '<li><p>' + escFr(step.text) + '</p>' + (step.code ? '<pre>' + step.code.split("\n").map(function (line) { return '<code>' + esc(line) + '</code>'; }).join("\n") + '</pre>' : '') + '</li>';
      }).join("") + '</ol>' +
      '<details class="more"><summary>' + (m.parent ? "Pour le parent" : esc(path.tips || "Voir les réponses")) + '</summary><div class="more-body"><ul>' + (m.parent || m.notes).map(function (t) { return '<li>' + escFr(t) + '</li>'; }).join("") + '</ul></div></details>' +
      '<div class="row mt">' + (date ? '<strong>Mission réussie le ' + dayMonth(date) + '.</strong>'
        : '<button class="big-btn blue" onclick="App.finishMission(\'' + subject.id + '\')">J\'ai réussi la mission</button>') + '</div></section>';
    window.scrollTo(0, 0);
  }

  function finishMission(subjectId) {
    var subject = findSubject(subjectId), key = missionKey(subject);
    if (progress.missions[key] || !confirm(subject.mission.parent ? "Tout est fait, et un parent est d'accord ?" : "Tout est fait ?")) return;
    progress.missions[key] = todayStr();
    progress.bananas++;
    saveProgress();
    renderMission(subjectId);
    toast("Mission réussie : une banane pour Titi !");
  }

  // Toutes les pauses en cours, toutes matières confondues : visibles d'un coup d'œil par les parents.
  function pausesHtml() {
    var lines = "";
    currentPath().subjects.forEach(function (s) {
      s.chapters.filter(isPaused).forEach(function (c) {
        var pause = progress.skipped[c.deck];
        lines += '<li><strong>' + esc(s.name + ", " + c.name) + '</strong> : depuis le ' + dayMonth(pause.since) + ", jusqu'au " + dayMonth(pause.until) + '</li>';
      });
    });
    return lines && '<section class="card pauses"><h2>Chapitres en pause</h2><p>Pas encore vus en classe : ils ne sortent ni dans les séances ni dans les épreuves.</p><ul>' + lines + '</ul></section>';
  }

  function renderChapter(subjectId, index) {
    var path = currentPath();
    var subject = path && path.subjects.filter(function (s) { return s.id === subjectId; })[0];
    var chapter = subject && subject.chapters[index];
    if (!chapter) { renderPath(); return; }
    var deck = chapterDeck(chapter);
    if (!deck) { fetchChapter(chapter, function () { renderChapter(subjectId, index); }); return; }
    session = null;
    enter("chapter", subjectId, index);
    var st = deckStats([deck]), skipped = isPaused(chapter), at = "'" + subjectId + "'," + index;
    var bonus = progress.days[todayStr()] !== "done" && (!lights() || stepKind(subjectId, chapter) === "bonus");
    appEl.innerHTML = '<button class="btn ghost small" onclick="App.openPath(\'' + subjectId + '\')">← ' + esc(pathTitle(path)) + '</button>' +
      '<section class="card mt"><p class="session-label">' + esc(subject.name) + '</p><h1>' + esc(chapter.name) + '</h1>' +
      '<p class="subtitle">' + st.known + (st.known > 1 ? " fiches sues" : " fiche sue") + " sur " + st.total + ", " + st.started + " en cours.</p>" + masteryBar(st) +
      '<div class="row mt"><button class="big-btn blue" onclick="App.startStep(' + at + ')">Dix questions sur ce chapitre</button></div>' +
      (bonus ? '<p class="hint">En bonus : cette séance ne comptera pas pour ' + currentTheme().words.today + ', car ' +
        (!lights() ? (currentTheme().words.feminine ? "elle" : "il") + " attend " + esc(lightingNames()) : path.ordered ? "ce chapitre est déjà découvert" : skipped ? "le chapitre est en pause" : tour().done.indexOf(subjectId) !== -1 ? "cette matière est déjà faite dans ta tournée" : "ce chapitre est déjà parcouru") + '.</p>' : '') +
      '<div class="row mt"><button class="btn" onclick="App.openDeck(\'' + deck.id + '\')">Voir les fiches et jouer</button>' + (path.ordered ? '</div>' :
      '<button class="btn" onclick="App.toggleChapter(' + at + ')">' + (skipped ? "Reprendre ce chapitre" : "Mettre en pause") + '</button></div>' +
      '<p class="hint">' + (skipped ? "En pause jusqu'au " + dayMonth(progress.skipped[chapter.deck].until) + " : il ne sort ni dans les séances ni dans les épreuves."
        : "Pas encore vu en classe ? Mets-le en pause : il ne sort plus pendant trois semaines, puis Titi te demande si tu l'as vu.") + '</p>') + '</section>';
    window.scrollTo(0, 0);
  }

  function toggleChapter(subjectId, index) {
    answerPause(subjectId, index, isPaused(findSubject(subjectId).chapters[index]));
    renderChapter(subjectId, index);
  }

  // seen : le chapitre a été vu en classe ; sinon, il part (ou repart) en pause.
  function answerPause(subjectId, index, seen) {
    var subject = findSubject(subjectId), key = subject.chapters[index].deck, old = progress.skipped[key];
    if (seen) delete progress.skipped[key];
    else if (activeChapters(subject).length < 2) {
      toast("Garde au moins un chapitre ouvert dans cette matière.");
      return;
    } else progress.skipped[key] = newPause(old && old.since);
    saveProgress();
  }

  /* ---------------- Épreuves : brevet blanc et grand défi ---------------- */

  var EXAM_QUESTIONS = 20;
  var EXAM_MINUTES = 20;
  var EXAM_MIN = 5; // en dessous, une étape n'a pas de défi

  function findSubject(id) {
    var path = currentPath();
    return path ? path.subjects.filter(function (s) { return s.id === id; })[0] : null;
  }

  // Tire les questions à tour de rôle dans chaque chapitre, pour tous les couvrir.
  function pickExam(subject) {
    var lists = activeChapters(subject).map(function (c) {
      var deck = chapterDeck(c);
      return deck ? shuffle(quizCards(deck)) : [];
    });
    var out = [], more = true;
    for (var i = 0; more; i++) {
      more = false;
      shuffle(lists).forEach(function (l) { if (l[i]) { more = true; out.push(l[i]); } });
    }
    return shuffle(out.slice(0, EXAM_QUESTIONS));
  }

  function renderExamIntro(subjectId) {
    var path = currentPath(), subject = findSubject(subjectId);
    if (!subject) { renderPath(); return; }
    session = null;
    enter("exam-intro", subjectId);
    var n = pickExam(subject).length;
    appEl.innerHTML = '<button class="btn ghost small" onclick="App.openPath(\'' + subject.id + '\')">← ' + esc(pathTitle(path)) + '</button>' +
      '<section class="card exam-intro mt">' + drawTalker("chouquette", "happy") + '<div><p class="session-label">' + esc(path.exam.name) + '</p><h1>' + esc(subject.name) + '</h1>' +
      (n ? '<ul><li>' + plural(n, "question") + ', ' + EXAM_MINUTES + ' minutes, une note sur 20.</li><li>Pas de correction avant la fin, mais tu peux revenir en arrière.</li>' +
        (subject.examNote ? '<li>' + esc(subject.examNote) + '</li>' : '') +
        '<li>Les questions ratées reviendront dans tes prochaines séances.</li>' +
        '<li>' + (!lights() ? waitingLine()
          : path.ordered ? (examCounts(subject) ? "La première fois, elle compte pour " + currentTheme().words.today + "." : "En bonus : elle a déjà compté une fois.")
          : examCounts(subject) ? "Elle compte pour ta tournée et pour " + currentTheme().words.today + "." : "En bonus : cette matière est déjà faite dans ta tournée.") + '</li></ul>' +
        (subject.examDay && subject.examDay > todayStr() ? '<p>Le jour prévu est ' + shortDate(subject.examDay) + '. Tu peux déjà faire une répétition.</p>' : '') +
        '<button class="big-btn blue" onclick="App.startExam(\'' + subject.id + '\')">Commencer</button>'
        : '<p>Tous les chapitres sont en pause : remets-en au moins un pour passer l\'épreuve.</p>') + '</div></section>';
    window.scrollTo(0, 0);
  }

  // Une épreuve vaut la séance de sa matière dans la tournée ; le jour prévu, elle compte toujours.
  // Dans un parcours par étapes, un défi compte une fois, puis quand tout est découvert.
  function examCounts(subject) {
    if (currentPath().ordered) return !progress.exams[examKey(subject)] || !currentStage();
    return subject.examDay === todayStr() || stepsLeft().indexOf(subject.id) !== -1;
  }

  function startExam(subjectId) {
    var subject = findSubject(subjectId), cards = subject ? pickExam(subject) : [];
    if (!cards.length) return;
    var s = session = {
      mode: "exam", subjectId: subjectId, key: examKey(subject), cards: cards, index: 0,
      choices: cards.map(function (c) { return shuffle([c.answer].concat(shuffle(c.wrong).slice(0, 3))); }),
      picks: cards.map(function () { return null; }),
      deadline: Date.now() + EXAM_MINUTES * 60000
    };
    s.timer = setInterval(function () {
      if (session !== s || s.finished) { clearInterval(s.timer); return; }
      if (Date.now() >= s.deadline) { finishExam(); return; }
      var el = document.getElementById("exam-time");
      if (el) el.textContent = examTime();
    }, 500);
    renderExam();
  }

  function examTime() {
    var left = Math.max(Math.ceil((session.deadline - Date.now()) / 1000), 0), sec = left % 60;
    return Math.floor(left / 60) + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function renderExam() {
    view = "exam";
    var s = session, end = s.index >= s.cards.length;
    var blank = s.picks.filter(function (p) { return p === null; }).length;
    var html = '<div class="session"><div class="session-top">' +
      '<button class="close-btn" aria-label="Quitter l\'épreuve" onclick="App.back()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg></button>' +
      '<div class="session-bar"><i style="width:' + (s.index / s.cards.length * 100) + '%"></i></div>' +
      '<span class="exam-time" id="exam-time">' + examTime() + '</span></div>';
    if (end) {
      html += '<h1 class="session-question">On rend la copie ?</h1><p>' +
        (blank ? "Il reste " + plural(blank, "question") + " sans réponse. Autant tenter ta chance." : "Tu as répondu à tout. Il te reste du temps pour relire.") + '</p>' +
        '<div class="session-foot"><button class="btn" onclick="App.goExam(-1)">Relire</button><button class="big-btn blue" onclick="App.finishExam()">Rendre ma copie</button></div>';
    } else {
      html += '<p class="session-label">Question ' + (s.index + 1) + " sur " + s.cards.length + '</p><h1 class="session-question">' + escFr(s.cards[s.index].question) + '</h1>' +
        answersHtml(s.choices[s.index], s.picks[s.index], null, "answerExam") +
        '<div class="session-foot"><button class="btn"' + (s.index ? "" : " disabled") + ' onclick="App.goExam(-1)">Précédente</button>' +
        '<button class="btn" onclick="App.goExam(1)">' + (s.picks[s.index] === null ? "Passer" : "Suivante") + '</button></div>';
    }
    appEl.innerHTML = html + '</div>';
    window.scrollTo(0, 0);
  }

  function answerExam(i) {
    session.picks[session.index] = i;
    session.index++;
    renderExam();
  }

  function goExam(step) {
    var s = session;
    s.index = Math.min(Math.max(s.index + step, 0), s.cards.length);
    // « Relire » depuis la fin : on commence par la première question sans réponse.
    if (step < 0 && s.index === s.cards.length - 1 && s.picks.indexOf(null) !== -1) s.index = s.picks.indexOf(null);
    renderExam();
  }

  function finishExam() {
    var s = session, today = todayStr(), score = 0, answered = 0;
    if (s.finished) return;
    s.finished = true;
    clearInterval(s.timer);
    s.wrong = [];
    s.cards.forEach(function (card, i) {
      var pick = s.picks[i] === null ? null : s.choices[i][s.picks[i]], good = pick === card.answer;
      if (good) score++; else s.wrong.push({ card: card, pick: pick });
      if (!good || !isSeen(card) || card.srs.due <= today) applyLeitner(card, good);
      if (pick !== null) { answered++; countAnswer(); }
    });
    save();
    var mark = Math.round(score / s.cards.length * 40) / 2, old = progress.exams[s.key], counts = examCounts(findSubject(s.subjectId));
    progress.exams[s.key] = { mark: mark, best: Math.max(mark, old ? old.best : 0), date: today };
    if (answered >= Math.min(DAILY_GOAL, s.cards.length) && counts) finishStep({ id: s.subjectId, kind: "tour" });
    saveProgress();
    renderExamEnd(mark, old);
  }

  function renderExamEnd(mark, old) {
    view = "exam-end";
    var s = session;
    var say = mark >= 16 ? "Mention très bien dans la poche. Je n'ai rien vu, promis."
      : mark >= 12 ? "C'est solide. On consolide le reste, tranquillement."
      : mark >= 10 ? "La moyenne est là. Les fiches ratées vont revenir, et elles vont le regretter."
      : "Un brevet blanc, ça sert à ça : savoir quoi revoir. On s'y remet demain.";
    if (progress.path !== "brevet") say = mark >= 16 ? "Impressionnant. Même Chouquette a applaudi." : mark >= 10 ? "Bien joué. Encore quelques séances et c'est plié." : "Maintenant, on sait quoi revoir. On s'y remet demain.";
    var html = '<section class="card exam-end">' + (mark >= 10 ? drawTalker("titi", "proud") : drawTalker("chouquette", "happy")) +
      '<div><h1>' + formatMark(mark) + '</h1><p>' + esc(say) + '</p>' +
      (old ? '<p class="counter">La fois d\'avant : ' + formatMark(old.mark) + '</p>' : '') +
      (s.won ? '<p class="counter">Et ' + currentTheme().words.done + '.</p>' : '') +
      (s.tourDone ? '<p class="counter">Tournée finie : une banane pour Titi !</p>' : '') +
      '<div class="row mt"><button class="btn primary" onclick="App.openPath(\'' + s.subjectId + '\')">Retour au parcours</button></div></div></section>';
    if (s.wrong.length) {
      html += '<section class="card mt"><h2>La correction</h2>';
      s.wrong.forEach(function (w) {
        html += '<div class="correction"><strong>' + escFr(w.card.question) + '</strong>' +
          '<span class="was">' + (w.pick === null ? "Pas de réponse" : "Ta réponse : " + escFr(w.pick)) + '</span>' +
          '<span class="is">Bonne réponse : ' + escFr(w.card.answer) + '</span>' +
          (w.card.explanation ? '<p>' + escFr(w.card.explanation) + '</p>' : '') + helpHtml(w.card, w.pick) + '</div>';
      });
      html += '</section>';
    }
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------------- Parcours créés dans l'appli ----------------
     Rangés dans progress.custom, ils suivent les règles d'un parcours par étapes. Un chapitre
     désigne son paquet par le nom d'un paquet fourni, ou par la clé d'un paquet du profil. */

  var PATH_FORMAT = "quiztiti-parcours";
  var CUSTOM_ID = /^perso-[a-z0-9]+$/;
  var PATH_NAME_MAX = 30;
  var draft = null; // parcours en cours d'écriture : { id, name, subjects, at, changed }
  var openedExamples = {}; // paquets des fichiers dépliés dans le choix, par fichier

  // Remet d'aplomb un parcours créé (stockage, fichier reçu, éditeur) et le complète.
  // Renvoie null s'il n'a pas de nom ou plus aucun paquet.
  function buildPath(raw) {
    if (!raw || typeof raw !== "object") return null;
    var text = function (s) { return typeof s === "string" ? s.trim().slice(0, PATH_NAME_MAX) : ""; };
    var list = function (x) { return (Array.isArray(x) ? x : []).filter(function (e) { return e && typeof e === "object"; }); };
    var name = text(raw.name), ids = [], taken = [];
    var subjects = list(raw.subjects).map(function (s) {
      var id = /^e[a-z0-9]+$/.test(s.id) && ids.indexOf(s.id) === -1 ? s.id : "e" + uid();
      ids.push(id);
      return {
        id: id, label: text(s.label), // label : le nom choisi, vide si l'étape n'en a pas
        chapters: list(s.chapters).filter(function (c) {
          if (typeof c.deck !== "string" || !c.deck || taken.indexOf(c.deck) !== -1) return false;
          taken.push(c.deck);
          return true;
        }).map(function (c) {
          var chapter = { deck: c.deck, name: typeof c.name === "string" && c.name.trim() || c.deck };
          if (/^[a-z0-9-]+\.json$/.test(c.file)) chapter.file = c.file;
          return chapter;
        })
      };
    }).filter(function (s) { return s.chapters.length; });
    if (!name || !subjects.length) return null;
    subjects.forEach(function (s, i) { s.name = s.label || (subjects.length > 1 ? "Étape " + (i + 1) : name); });
    return {
      name: name, title: name, custom: true, ordered: true, subjects: subjects,
      summary: plural(taken.length, "paquet") + (subjects.length > 1 ? " en " + subjects.length + " étapes" : "") + ". Un parcours créé ici.",
      exam: { name: "Défi", when: "Quand tu te sens prêt" }
    };
  }

  // Le nom d'une étape avec son numéro, sauf s'il n'y en a qu'une ou si elle n'a pas de nom.
  function stageTitle(path, subject) {
    return path.subjects.length > 1 && subject.label !== "" ? path.subjects.indexOf(subject) + 1 + ". " + subject.name : subject.name;
  }

  // Suit les renommages, et retire les paquets supprimés que rien ne permet de retrouver.
  // La note d'une étape qui disparaît s'en va avec elle.
  function cleanCustomPaths() {
    Object.keys(progress.custom).forEach(function (id) {
      var path = progress.custom[id];
      path.subjects.forEach(function (s) {
        s.chapters = s.chapters.filter(function (c) {
          var deck = chapterDeck(c);
          if (deck) c.name = deck.name;
          return deck || c.file;
        });
      });
      path = buildPath(path);
      if (!path) { dropPath(id); return; }
      progress.custom[id] = path;
      var keys = path.subjects.map(function (s) { return id + ":" + s.id; });
      Object.keys(progress.exams).forEach(function (k) { if (k.indexOf(id + ":") === 0 && keys.indexOf(k) === -1) delete progress.exams[k]; });
    });
  }

  function dropPath(id) {
    delete progress.custom[id];
    delete progress.tours[id];
    delete progress.themes[id];
    Object.keys(progress.exams).forEach(function (k) { if (k.indexOf(id + ":") === 0) delete progress.exams[k]; });
    progress.paths = progress.paths.filter(function (p) { return p !== id; });
    if (progress.path === id) progress.path = progress.paths[0] || "";
  }

  // Le chapitre qui désigne ce paquet. own : le paquet du profil, le temps de l'édition.
  function chapterFor(deck) {
    var finds = function (key) { return !!key && chapterDeck({ deck: key }) === deck; };
    var key = finds(deck.ref) ? deck.ref : finds(deck.key) ? deck.key : "perso:" + deck.id;
    var chapter = { deck: key, name: deck.name, own: deck.id };
    var known = flatten(pathIds().map(function (id) { return chaptersOf(pathById(id)); })).filter(function (c) { return c.file && c.deck === key; })[0];
    if (known) chapter.file = known.file;
    return chapter;
  }

  function editPath(id) {
    var path = id ? progress.custom[id] : null;
    draft = { id: id || "", name: path ? path.name : "", subjects: [], at: 0, changed: false };
    if (path) {
      draft.subjects = path.subjects.map(function (s) {
        return { id: s.id, label: s.label, chapters: s.chapters.map(function (c) {
          var deck = chapterDeck(c);
          return { deck: c.deck, name: c.name, file: c.file, own: deck ? deck.id : "" };
        }) };
      });
    } else addStage(true);
    renderPathForm();
  }

  function addStage(quiet) {
    draft.subjects.push({ id: "e" + uid(), label: "", chapters: [] });
    if (quiet) return;
    draft.changed = true;
    renderPathForm("#stage-" + (draft.subjects.length - 1));
  }

  function removeStage(i) {
    var n = draft.subjects[i].chapters.length;
    if (n && !confirm("Retirer cette étape et " + (n > 1 ? "ses " + n + " paquets" : "son paquet") + " du parcours ?")) return;
    draft.subjects.splice(i, 1);
    draft.changed = true;
    renderPathForm();
  }

  function moveStage(i, step) {
    draft.subjects.splice(i + step, 0, draft.subjects.splice(i, 1)[0]);
    draft.changed = true;
    renderPathForm("#stage-" + (i + step));
  }

  // Monte ou descend un paquet ; au bout d'une étape, il passe dans la voisine.
  function moveDeck(si, ci, step) {
    var list = draft.subjects[si].chapters, chapter = list.splice(ci, 1)[0];
    ci += step;
    if (ci < 0) { si--; ci = draft.subjects[si].chapters.length; }
    else if (ci > list.length) { si++; ci = 0; }
    draft.subjects[si].chapters.splice(ci, 0, chapter);
    draft.changed = true;
    var row = "#deck-" + si + "-" + ci;
    renderPathForm(row + ' [data-step="' + step + '"]:enabled, ' + row + " [data-step]:enabled");
  }

  function removeDeck(si, ci) {
    draft.subjects[si].chapters.splice(ci, 1);
    draft.changed = true;
    renderPathForm("#add-" + si);
  }

  // Ce que contient un paquet : le nombre de fiches, et s'il manque de quoi faire un défi.
  function deckNote(cards, quiz) {
    return plural(cards, "fiche") + (quiz ? "" : ", sans QCM");
  }

  function chapterNote(chapter) {
    var deck = findDeck(chapter.own);
    return deck ? deckNote(cardsOfType(deck, "classic").length, quizCards(deck).length)
      : chapter.cards ? deckNote(chapter.cards, chapter.quiz) : "à télécharger";
  }

  var MOVE_ICONS = { "-1": "M12 19V5M6 11L12 5L18 11", 1: "M12 5V19M6 13L12 19L18 13", 0: "M6 6L18 18M18 6L6 18" };

  function moveBtn(step, label, call, disabled) {
    return '<button class="move-btn"' + (step ? ' data-step="' + step + '"' : '') + ' aria-label="' + esc(label) + '" onclick="App.' + call + '"' + (disabled ? " disabled" : "") + '>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + MOVE_ICONS[step] + '"/></svg></button>';
  }

  // focus : l'élément à garder sélectionné après un déplacement.
  function renderPathForm(focus) {
    var y = view === "path-form" ? window.scrollY : 0, stages = draft.subjects, many = stages.length > 1;
    session = null;
    enter("path-form");
    var html = '<button class="btn ghost small" onclick="App.back()">← Retour</button><h1 class="mt">' + (draft.id ? "Modifier le parcours" : "Créer un parcours") + '</h1>' +
      '<p class="subtitle">Range des paquets dans l\'ordre où il faut les apprendre : ils s\'ouvriront un par un.</p>' +
      '<section class="card"><label for="path-name">Nom du parcours</label><input type="text" id="path-name" maxlength="' + PATH_NAME_MAX + '" autocomplete="off" placeholder="Ex. : Les planètes" value="' + esc(draft.name) + '" oninput="App.namePath(this.value)"></section>';
    stages.forEach(function (s, si) {
      html += '<section class="card stage"><div class="row spread"><h2>' + (many ? "Étape " + (si + 1) : "Les paquets, dans l'ordre") + '</h2>' +
        (many ? '<span class="moves">' + moveBtn(-1, "Monter l'étape " + (si + 1), "moveStage(" + si + ",-1)", !si) + moveBtn(1, "Descendre l'étape " + (si + 1), "moveStage(" + si + ",1)", si === stages.length - 1) +
          moveBtn(0, "Retirer l'étape " + (si + 1), "removeStage(" + si + ")") + '</span>' : '') + '</div>' +
        (many ? '<label for="stage-' + si + '">Nom de l\'étape (facultatif)</label><input type="text" id="stage-' + si + '" maxlength="' + PATH_NAME_MAX + '" autocomplete="off" value="' + esc(s.label) + '" oninput="App.nameStage(' + si + ',this.value)">' : '') +
        '<ol class="stage-decks">' + s.chapters.map(function (c, ci) {
          var at = si + "," + ci;
          return '<li id="deck-' + si + "-" + ci + '"><span><strong>' + esc(c.name) + '</strong> ' + chapterNote(c) + '</span><span class="moves">' +
            moveBtn(-1, "Monter " + c.name, "moveDeck(" + at + ",-1)", !si && !ci) + moveBtn(1, "Descendre " + c.name, "moveDeck(" + at + ",1)", si === stages.length - 1 && ci === s.chapters.length - 1) +
            moveBtn(0, "Retirer " + c.name, "removeDeck(" + at + ")") + '</span></li>';
        }).join("") + '</ol><button class="btn" id="add-' + si + '" onclick="App.pickDecks(' + si + ')">+ Ajouter des paquets</button></section>';
    });
    html += '<button class="btn" onclick="App.addStage()">+ Ajouter une étape</button>' +
      '<p class="hint">Une étape finie ouvre un défi noté, si au moins ' + EXAM_MIN + ' de ses fiches ont des mauvaises réponses. Les paquets du parcours passent en révision espacée.</p>' +
      '<div class="row mt"><button class="btn primary" onclick="App.savePath()">Enregistrer le parcours</button><button class="btn ghost" onclick="App.back()">Annuler</button></div>' +
      (draft.id ? '<p class="hint"><button class="text-btn" onclick="App.deletePath(\'' + draft.id + '\')">Supprimer ce parcours</button></p>' : '');
    appEl.innerHTML = html;
    window.scrollTo(0, y);
    var el = focus && document.querySelector(focus);
    if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "nearest" }); }
  }

  /* Le choix des paquets d'une étape. */

  function pickDecks(si) {
    draft.at = si;
    renderPathPicker();
  }

  // Une ligne du choix. call : ce qui ajoute ou retire le paquet.
  function pickRow(chapter, note, call) {
    var at = -1;
    draft.subjects.forEach(function (s, i) { if (s.chapters.some(function (c) { return c.deck === chapter.deck; })) at = i; });
    return '<div class="path-line"><span><strong>' + esc(chapter.name) + '</strong> ' + note + '</span>' +
      (at !== -1 && at !== draft.at ? '<span>Étape ' + (at + 1) + '</span>'
        : '<button class="btn' + (at === -1 ? " primary" : "") + '" aria-label="' + (at === -1 ? "Ajouter " : "Retirer ") + esc(chapter.name) + '" onclick="App.' + call + '">' + (at === -1 ? "Ajouter" : "Retirer") + '</button>') + '</div>';
  }

  // Un paquet fourni que le profil n'a pas encore : il sera téléchargé à l'enregistrement.
  function exampleChapter(file, raw) {
    var cards = raw.cards.filter(function (c) { return c.type !== "riddle"; });
    return { deck: raw.name, name: raw.name, file: file, own: "", cards: cards.length, quiz: cards.filter(function (c) { return c.wrong && c.wrong.length; }).length };
  }

  function renderPathPicker() {
    var y = view === "path-pick" ? window.scrollY : 0;
    view = "path-pick";
    var mine = decks.filter(function (d) { return cardsOfType(d, "classic").length; }), n = draft.subjects[draft.at].chapters.length;
    var html = '<button class="btn ghost small" onclick="App.backToPath()">← ' + (draft.id ? "Modifier le parcours" : "Créer un parcours") + '</button>' +
      '<h1 class="mt">Ajouter des paquets' + (draft.subjects.length > 1 ? " à l'étape " + (draft.at + 1) : "") + '</h1><section class="card"><h2>Mes paquets</h2>' +
      (mine.length ? mine.map(function (d) { var c = chapterFor(d); return pickRow(c, chapterNote(c), "toggleDeck('" + d.id + "')"); }).join("")
        : '<p>Aucun paquet de fiches pour l\'instant. Crée-en un dans « Fiches », ou prends un paquet fourni.</p>') +
      (mine.length < decks.length ? '<p class="hint">Les paquets d\'énigmes n\'y sont pas : une séance ne pose que des questions.</p>' : '') + '</section>';
    // Un fichier d'énigmes n'a pas sa place ici.
    var files = (examples || []).map(function (ex, i) { return { ex: ex, i: i }; }).filter(function (f) { return !/énigme/.test(f.ex.badge); });
    if (files.length) {
      html += '<section class="card"><h2>Paquets fournis</h2>' + files.map(function (f) {
        var list = openedExamples[f.ex.file];
        if (!list) {
          return '<div class="path-line"><span><strong>' + esc(f.ex.name) + '</strong> ' + esc(f.ex.badge) + '</span><button class="btn" aria-label="Voir ' + esc(f.ex.name) + '" onclick="App.openExample(' + f.i + ')">Voir</button></div>';
        }
        var rows = list.map(function (raw, k) { return chapterDeck({ deck: raw.name }) ? "" : pickRow(exampleChapter(f.ex.file, raw), chapterNote(exampleChapter(f.ex.file, raw)), "toggleExample(" + f.i + "," + k + ")"); }).join("");
        return rows || '<div class="path-line"><span><strong>' + esc(f.ex.name) + '</strong> Déjà dans tes paquets, plus haut.</span></div>';
      }).join("") + '</section>';
    }
    appEl.innerHTML = html + '<div class="pick-foot"><button class="big-btn blue" onclick="App.backToPath()">Terminé' + (n ? " : " + plural(n, "paquet") : "") + '</button></div>';
    window.scrollTo(0, y);
  }

  function openExample(i) {
    var file = examples[i].file;
    loadExample(file).then(function (list) {
      openedExamples[file] = list.filter(function (d) { return d.cards.some(function (c) { return c.type !== "riddle"; }); });
      if (view !== "path-pick") return;
      renderPathPicker();
      var first = document.querySelector('[onclick^="App.toggleExample(' + i + ',"]');
      if (first) first.focus({ preventScroll: true });
    }).catch(function () { toast("Impossible de charger ce paquet. Vérifie ta connexion."); });
  }

  function toggleInDraft(chapter, call) {
    var list = draft.subjects[draft.at].chapters, old = list.filter(function (c) { return c.deck === chapter.deck; })[0];
    if (old) list.splice(list.indexOf(old), 1); else list.push(chapter);
    draft.changed = true;
    renderPathPicker();
    var btn = document.querySelector('[onclick="App.' + call + '"]');
    if (btn) btn.focus({ preventScroll: true });
  }

  function savePath() {
    var d = draft, path = buildPath(d);
    if (d.saving) return;
    if (!d.name.trim()) { toast("Donne un nom au parcours."); document.getElementById("path-name").focus(); return; }
    if (!path) { toast("Ajoute au moins un paquet."); return; }
    if (pathIds().some(function (id) { return id !== d.id && pathById(id).name === path.name; })) { toast("Un autre parcours porte déjà ce nom."); return; }
    d.saving = true;
    chaptersOf(d).forEach(function (c) { var own = findDeck(c.own); if (own && c.deck.indexOf("perso:") === 0) own.key = c.deck; });
    installDecks(chaptersOf(path)).then(function () {
      var id = d.id || "perso-" + uid();
      progress.custom[id] = path;
      cleanCustomPaths();
      draft = null;
      if (!d.id) { followPath(id); renderThemes(id); toast("Parcours créé : " + path.name + "."); return; }
      saveProgress();
      renderPaths();
      toast("Parcours enregistré.");
    }).catch(function () {
      d.saving = false;
      toast("Impossible de charger un paquet fourni. Vérifie ta connexion.");
    });
  }

  function deletePath(id) {
    if (!confirm("Supprimer le parcours « " + progress.custom[id].name + " » ?\n\nSes paquets et tes progrès restent dans « Fiches ».")) return;
    draft = null;
    dropPath(id);
    saveProgress();
    renderPaths();
    toast("Parcours supprimé.");
  }

  // Le parcours et ses paquets dans un fichier, sans la progression de celui qui l'envoie.
  function sendPath(id) {
    var path = progress.custom[id], list = [];
    chaptersOf(path).forEach(function (c) {
      var deck = chapterDeck(c);
      if (!deck) return;
      var copy = { name: deck.name, description: deck.description, cards: deck.cards.map(function (card) {
        var out = Object.assign({}, card);
        delete out.srs;
        return out;
      }) };
      copy[c.file ? "ref" : deck.ref === c.deck ? "ref" : "key"] = c.deck;
      list.push(copy);
    });
    downloadJson("quiztiti-parcours-" + slugify(path.name) + ".json", { format: PATH_FORMAT, version: EXPORT_VERSION, id: id, name: path.name, subjects: path.subjects, decks: list });
    toast("Fichier enregistré. Sur l'autre appareil : onglet « Parcours », puis « Gérer mes parcours ».");
  }

  function receivePath(data) {
    var id = CUSTOM_ID.test(data.id) ? data.id : "perso-" + uid(), path = buildPath(data);
    var gifts = (Array.isArray(data.decks) ? data.decks : []).map(sanitizeDeck).filter(Boolean);
    gifts.forEach(function (d) { delete d.grown; d.cards.forEach(function (c) { delete c.srs; }); });
    if (path) {
      path.subjects.forEach(function (s) {
        s.chapters = s.chapters.filter(function (c) { return c.file || chapterDeck(c) || gifts.some(function (d) { return isDeckOf(d, c); }); });
      });
      path = buildPath(path);
    }
    if (!path) { toast("Ce fichier ne contient pas de parcours lisible."); return; }
    var old = progress.custom.hasOwnProperty(id) && progress.custom[id];
    if (old && !confirm("Tu as déjà le parcours « " + old.name + " ». Le mettre à jour ? Tes progrès restent.")) return;
    installDecks(chaptersOf(path), gifts).then(function () {
      progress.custom[id] = path;
      cleanCustomPaths();
      followPath(id);
      if (!old) renderThemes(id);
      toast(old ? "Parcours mis à jour : " + path.name + "." : "Parcours ajouté : " + path.name + ".");
    }).catch(function () { toast("Impossible de charger un paquet fourni. Vérifie ta connexion."); });
  }

  /* ---------------- Vue : gérer ses parcours ---------------- */

  function renderPaths() {
    session = null;
    enter("paths");
    var path = currentPath();
    var html = '<button class="btn ghost small" onclick="App.openPath()">← ' + (path ? esc(pathTitle(path)) : "Choisir un parcours") + '</button>' +
      '<h1 class="mt">Mes parcours</h1><p class="subtitle">Tu peux en suivre plusieurs à la fois.</p>';
    var line = function (id) {
      var path = pathById(id), on = progress.paths.indexOf(id) !== -1, name = esc(path.name), work = pathWork(id), act = on ? "Arrêter" : work.any ? "Reprendre" : "Ajouter";
      var link = function (label, call, cls) {
        return '<button class="text-btn' + (cls || "") + '" aria-label="' + label + " : " + name + '" onclick="App.' + call + '(\'' + id + '\')">' + label + '</button>';
      };
      var links = (path.custom ? link("Modifier", "editPath", " calm") + link("Envoyer", "sendPath", " calm") : "") + (work.any ? link("Effacer les progrès", "erasePath") : "");
      return '<div class="path-line"><span><strong>' + name + '</strong> ' +
        (work.cards.length ? plural(work.cards.length, "fiche") + (work.cards.length > 1 ? " commencées" : " commencée") : "Pas encore commencé") + (links ? '<span class="path-links">' + links + '</span>' : '') + '</span>' +
        '<button class="btn" aria-label="' + act + " " + name + '" onclick="App.togglePath(\'' + id + '\')">' + act + '</button></div>';
    };
    // Ni suivis ni commencés : ils sont dans « Ajouter un parcours ».
    var stopped = otherPaths().filter(function (id) { return pathById(id).custom || pathWork(id).any; });
    if (progress.paths.length) html += '<section class="card"><h2>Ceux que tu suis</h2>' + progress.paths.map(line).join("") +
      '<p class="hint">Arrêter un parcours n\'efface rien : tu pourras le reprendre où tu en étais. Quand tu suis un parcours scolaire (6e, 5e, 4e ou brevet), c\'est lui qui valide ta journée.</p></section>';
    if (stopped.length) html += '<section class="card"><h2>Ceux que tu as arrêtés</h2>' + stopped.map(line).join("") + '</section>';
    html += '<section class="card"><h2>En ajouter un</h2><div class="row mt">' +
      '<button class="btn primary" onclick="App.' + (progress.paths.length ? "addPath" : "openPath") + '()">+ Ajouter un parcours</button>' +
      '<button class="btn" onclick="App.editPath()">Créer un parcours</button><button class="btn" onclick="App.askImport()">Ouvrir un parcours reçu</button></div></section>';
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  /* ---------------- Vue : profil (chapeaux, joueurs, réglages, sauvegarde) ---------------- */

  function profileName(p) {
    return p.name || "Joueur 1";
  }

  function renderMe() {
    session = null;
    enter("me");
    var me = profiles.filter(function (p) { return p.id === activeProfile; })[0];
    var html = '<h1>' + (me.name ? "Profil de " + esc(me.name) : "Ton profil") + '</h1>' +
      '<p class="subtitle">' + (progress.best ? "Record : " + plural(progress.best, "jour") + " d'affilée. " : "") + (progress.bananas ? "Bananes gagnées : " + progress.bananas + ". " : "") + "Parcours : " +
      (progress.paths.map(function (id) { return esc(pathById(id).name); }).join(", ") || "aucun") + '.</p>' +
      '<section class="card"><h2>Les chapeaux de Titi</h2><p>Chaque chapeau se gagne avec des jours d\'affilée. Touche celui que Titi doit porter.</p>' + hatsHtml(0) + '</section>' +
      '<section class="card"><h2>Qui joue sur cet appareil ?</h2><div class="row">';
    if (profiles.length > 1) profiles.forEach(function (p) {
      html += '<button class="btn' + (p === me ? " primary" : "") + '" onclick="App.switchProfile(\'' + p.id + '\')">' + esc(profileName(p)) + '</button>';
    });
    html += '</div><label for="my-name">Mon prénom ou mon surnom</label><div class="guess-row"><input type="text" id="my-name" maxlength="20" autocomplete="off" value="' + esc(me.name) + '"><button class="btn" onclick="App.renameProfile()">Enregistrer</button></div>' +
      '<label for="new-name">Ajouter quelqu\'un</label><div class="guess-row"><input type="text" id="new-name" maxlength="20" autocomplete="off" placeholder="Son prénom"><button class="btn" onclick="App.addProfile()">Ajouter</button></div>' +
      '<p class="hint">Chacun a ses paquets, sa série et ses parcours.' + (me.id ? ' <button class="text-btn" onclick="App.removeProfile()">Supprimer le profil ' + esc(profileName(me)) + '</button>' : '') + '</p></section>' +
      aiSettingsHtml() + remindersHtml() + installHtml() +
      '<section class="card"><h2>Changer d\'appareil</h2><p>La progression reste sur cet appareil. Pour la retrouver ailleurs, enregistre une sauvegarde ici, puis ouvre-la sur l\'autre.</p>' +
      '<div class="row mt"><button class="btn" onclick="App.exportBackup()">Enregistrer une sauvegarde</button><button class="btn" onclick="App.askImport()">Ouvrir une sauvegarde</button></div></section>' +
      sourcesHtml();
    appEl.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function wearHat(id) {
    progress.hat = id;
    saveProgress();
    renderMe();
  }

  function saveProfiles() {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  }

  function renameProfile() {
    profiles.forEach(function (p) {
      if (p.id === activeProfile) p.name = document.getElementById("my-name").value.trim();
    });
    saveProfiles();
    renderMe();
  }

  function addProfile() {
    var name = document.getElementById("new-name").value.trim();
    if (!name) { toast("Écris d'abord un prénom."); return; }
    var p = { id: uid(), name: name };
    profiles.push(p);
    saveProfiles();
    switchProfile(p.id);
  }

  // Chaque profil a ses propres clés de stockage : on recharge la page pour repartir au propre.
  function switchProfile(id) {
    if (id === activeProfile) return;
    localStorage.setItem(ACTIVE_KEY, id);
    location.reload();
  }

  // Ce qu'un profil a fait dans un parcours, suivi ou arrêté. Seuls comptent les paquets que
  // le parcours a pris en charge (ref ou key), pas un paquet perso qui porte le même nom.
  function pathWork(id) {
    var path = pathById(id), chapters = chaptersOf(path), keys = path.subjects.map(function (s) { return id + ":" + s.id; });
    var has = function (map) { return function (k) { return map.hasOwnProperty(k); }; };
    var work = {
      cards: flatten(decks.filter(function (d) { return chapters.some(function (c) { return isDeckOf(d, c); }); }).map(function (d) { return d.cards; }))
        .filter(function (c) { return c.srs && (c.srs.n > 0 || c.srs.box > 1); }),
      exams: keys.filter(has(progress.exams)),
      missions: keys.filter(has(progress.missions)),
      pauses: path.ordered ? [] : chapters.map(function (c) { return c.deck; }).filter(has(progress.skipped)),
      tour: progress.tours[id]
    };
    work.any = work.cards.length + work.exams.length + work.missions.length + work.pauses.length > 0;
    return work;
  }

  // Remet un parcours à zéro. La série, les bananes et les chapeaux sont communs à tous : ils restent.
  function erasePath(id) {
    var work = pathWork(id), y = window.scrollY, name = pathById(id).name;
    var list = [[work.cards, "fiche commencée", "fiches commencées"], [work.exams, "note", "notes"], [work.missions, "mission réussie", "missions réussies"], [work.pauses, "chapitre en pause", "chapitres en pause"]]
      .filter(function (l) { return l[0].length; }).map(function (l) { return l[0].length + " " + l[l[0].length > 1 ? 2 : 1]; }).join(", ");
    // Un paquet présent dans deux parcours n'a qu'une progression.
    var also = progress.paths.filter(function (other) {
      return other !== id && pathWork(other).cards.some(function (c) { return work.cards.indexOf(c) !== -1; });
    }).map(function (other) { return pathById(other).name; }).join(" et ");
    if (!work.any || !confirm("Effacer les progrès de « " + name + " » ? " + list + "." + (also ? "\n\nDes paquets servent aussi dans " + also + " : ils y repartiront de zéro." : "") + "\n\nOn ne pourra pas revenir en arrière. La série, les bananes et les chapeaux restent.")) return;
    work.cards.forEach(function (c) { c.srs = { box: 1, due: todayStr() }; });
    decks.forEach(function (d) { if (work.cards.some(function (c) { return d.cards.indexOf(c) !== -1; })) delete d.grown; });
    work.exams.forEach(function (k) { delete progress.exams[k]; });
    work.missions.forEach(function (k) { delete progress.missions[k]; });
    Object.keys(progress.letters).forEach(function (k) { if (k.indexOf(id + ":") === 0) delete progress.letters[k]; });
    work.pauses.forEach(function (k) { delete progress.skipped[k]; });
    delete progress.tours[id];
    save();
    saveProgress();
    renderPaths();
    window.scrollTo(0, y);
    toast("Progrès effacés : " + name + " repart de zéro.");
  }

  function removeProfile() {
    var me = profiles.filter(function (p) { return p.id === activeProfile; })[0];
    if (!me.id || !confirm("Supprimer le profil « " + profileName(me) + " », ses paquets et sa progression ?")) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PROGRESS_KEY);
    profiles = profiles.filter(function (p) { return p !== me; });
    saveProfiles();
    switchProfile("");
  }

  function exportBackup() {
    var me = profiles.filter(function (p) { return p.id === activeProfile; })[0];
    downloadJson("quiztiti-sauvegarde-" + slugify(profileName(me)) + "-" + todayStr() + ".json", {
      format: BACKUP_FORMAT, version: EXPORT_VERSION, name: me.name, decks: decks, progress: progress
    });
    toast("Sauvegarde enregistrée.");
  }

  function restoreBackup(data) {
    if (!Array.isArray(data.decks)) { toast("Sauvegarde illisible."); return; }
    if (!confirm("Remplacer les paquets et la progression de ce profil par ceux de la sauvegarde ?")) return;
    decks = data.decks.map(sanitizeDeck).filter(Boolean);
    progress = sanitizeProgress(data.progress);
    cleanCustomPaths();
    save();
    saveProgress();
    toast("Sauvegarde restaurée.");
    renderToday();
  }

  /* ---------------- Installation sur l'écran d'accueil ---------------- */

  var installEvent = null; // proposé par Chrome et Edge (Android, PC)

  function isInstalled() {
    return navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  }

  function isIos() {
    return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function installHtml() {
    if (isInstalled()) return "";
    if (isIos()) {
      return '<section class="card install"><h2>Mets Titi sur ton écran d\'accueil</h2>' +
        '<p>Dans Safari, touche Partager, puis « Sur l\'écran d\'accueil ». Fais-le avant de commencer : l\'appli installée a sa propre progression, et l\'iPhone ne l\'effacera pas.</p></section>';
    }
    return installEvent
      ? '<section class="card install"><h2>Installe QuizTiti</h2><p>L\'appli s\'ouvrira d\'un geste, même sans connexion.</p><button class="btn primary" onclick="App.install()">Installer</button></section>'
      : "";
  }

  function install() {
    if (!installEvent) return;
    installEvent.prompt();
    installEvent = null;
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installEvent = e;
    if (view === "today") renderToday(); else if (view === "welcome") renderWelcome();
  });

  /* ---------------- Barre de navigation ---------------- */

  // Onglet allumé pour chaque vue ; une vue absente est une partie en cours (plein écran sur mobile).
  var TAB_OF = {
    today: "today", welcome: "today", themes: "path", "add-path": "path", choice: "today", path: "path", chapter: "path", mission: "path", letter: "path", "exam-intro": "path", "exam-end": "path",
    paths: "path", "path-form": "path", "path-pick": "path",
    home: "decks", deck: "decks", "deck-form": "decks", "card-form": "decks", me: "me"
  };

  function updateNav() {
    track();
    var tab = TAB_OF[view];
    // Les fiches d'un chapitre : on est toujours dans le parcours.
    if (tab === "decks" && trail.some(function (p) { return p.key === "chapter"; })) tab = "path";
    // Le choix du parcours : à la première visite c'est l'accueil, ensuite c'est l'onglet « Parcours ».
    if (view === "welcome" && progress.path !== undefined) tab = "path";
    document.body.classList.toggle("playing", !tab);
    document.querySelectorAll(".tabs button").forEach(function (b) {
      if (b.getAttribute("data-tab") === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    var m = nextMilestone(), chip = document.getElementById("countdown");
    chip.hidden = !m;
    chip.textContent = m ? milestoneText(m) : "";
  }
  new MutationObserver(updateNav).observe(appEl, { childList: true });

  /* Le chemin suivi dans l'appli, pour que le bouton Retour du téléphone ou du navigateur revienne
     à l'écran d'avant au lieu de tout fermer. Il part toujours de l'accueil : un onglet le reprend
     au début, un écran déjà traversé le raccourcit. L'historique du navigateur a une entrée par
     étape ({ n }), tenue à jour après chaque affichage (track, appelée par updateNav). */
  var PLACES = {
    today: renderToday, welcome: renderWelcome, choice: renderChoice, themes: renderThemes, "add-path": renderAddPath,
    path: renderPath, paths: renderPaths, chapter: renderChapter, letter: renderLetter, mission: renderMission, "exam-intro": renderExamIntro,
    "path-form": renderPathForm, home: renderHome, deck: renderDeck, me: renderMe
  };
  // Une partie (toutes les autres vues) ou un formulaire : on n'y revient pas, l'écran suivant le remplace.
  var PASSING = { play: 1, join: 1, "deck-form": 1, "card-form": 1, "path-form": 1, "path-pick": 1 };
  var base = 0;       // numéro de l'entrée de l'historique où commence le chemin
  var backTo = null;  // hauteur de page à retrouver après un retour
  var tabTapped = false;

  function place() {
    var render = PLACES[view], args = render && view !== "path-form" ? viewArgs : [];
    return { key: render || PASSING[view] ? view : "play", args: args, y: 0, render: function () { (render || renderToday).apply(null, args); } };
  }

  function track() {
    if (moving) return;
    var here = place(), last = trail.length - 1, at = -1, next, y = backTo;
    trail.forEach(function (p, i) { if (p.key === here.key) at = i; });
    if (here.key === "today" || (here.key === "welcome" && progress.path === undefined)) next = [here];
    else if (/^(path|home|me|welcome)$/.test(here.key)) next = [{ key: "today", args: [], y: 0, render: renderToday }, here];
    else if (at !== -1) next = trail.slice(0, at).concat(here);
    else next = (last >= 0 && PASSING[trail[last].key] && here.key !== "path-pick" ? trail.slice(0, last) : trail).concat(here);
    if (at !== -1 && at < last && here.key !== "today" && !tabTapped) y = trail[at].y;
    var step = next.length - trail.length;
    if (last < 0) {
      base = (history.state && history.state.n) || 0;
      history.replaceState({ n: base }, "");
    } else if (step > 0) history.pushState({ n: base + next.length - 1 }, "");
    trail = next;
    if (last >= 0 && step < 0) travel(step);
    backTo = null;
    tabTapped = false;
    if (y !== null) window.scrollTo(0, y);
  }

  // Aligne l'historique sur le chemin. C'est différé : « moving » jusqu'à l'arrivée.
  function travel(step) {
    moving = true;
    clearTimeout(travel.timer);
    travel.timer = setTimeout(arrived, 1000);
    history.go(step);
  }

  function arrived() {
    clearTimeout(travel.timer);
    moving = false;
    track();
  }

  // Les boutons « Annuler », « ✕ » et « ← Retour » de l'appli.
  function goBack() {
    (trail.length > 1 ? trail[trail.length - 2].render : renderToday)();
  }

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  document.addEventListener("click", function (e) {
    if (trail.length) trail[trail.length - 1].y = window.scrollY;
    tabTapped = !!e.target.closest(".topbar");
  }, true);

  window.addEventListener("popstate", function (e) {
    var n = e.state && e.state.n, last = trail.length - 1, left = false;
    if (typeof n !== "number") { // un lien d'invitation ouvert dans l'appli : une entrée de plus
      base++;
      history.replaceState({ n: base + last }, "");
      return;
    }
    if (moving) { arrived(); return; }
    if (n < base) base = n; // page rechargée en chemin : on repart de l'accueil
    var i = n - base, to = trail[i];
    if (i >= last) { if (i > last) travel(last - i); return; } // « Suivant » : rien à rejouer
    if (to.key === "path-form" && draft) { left = true; to.render(); }
    else goTo(function () { left = true; to.render(); });
    if (!left) { travel(last - i); return; } // il préfère finir sa partie
    trail.length = i + 1;
    backTo = to.key === "today" ? null : to.y;
  });

  // Change d'onglet, après confirmation si on abandonne une partie à plusieurs ou une épreuve.
  function goTo(render) {
    if (session && session.mode === "exam" && !session.finished && !confirm("Quitter l'épreuve ? Tes réponses seront perdues.")) return;
    var step = session && session.step;
    if (step && step.kind !== "bonus" && !step.finished && session.index && (lights() || !currentPath().ordered) &&
      !confirm("Quitter la séance ? Il faut la finir pour " + (lights() ? currentTheme().words.act + "." : "cocher cette matière."))) return;
    if ((view === "path-form" || view === "path-pick") && draft && draft.changed && !confirm("Quitter sans enregistrer le parcours ?")) return;
    draft = null;
    if (multi || view === "join") leaveMulti();
    if (!multi) render();
  }

  // Au clavier : 1 à 4 pour répondre (Entrée valide le bouton suivant, déjà sélectionné).
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key) || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    var btn = document.querySelectorAll("[data-choice]")[e.key - 1];
    if (btn && !btn.disabled) btn.click();
  });

  // Appli restée ouverte pendant la nuit : on remet l'accueil à jour au retour.
  var shownDay = todayStr();
  document.addEventListener("visibilitychange", function () {
    if (document.hidden || shownDay === todayStr()) return;
    shownDay = todayStr();
    if (view === "today") startOnLightingPath();
    if (view === "today") renderToday();
  });

  /* ---------------- API publique (handlers des boutons) ---------------- */

  window.App = {
    goHome: function () { goTo(renderToday); },
    openDecks: function () { goTo(renderHome); },
    openPath: function (subjectId) { goTo(function () { renderPath(subjectId); }); },
    openMe: function () { goTo(renderMe); },
    openPaths: function () { goTo(renderPaths); },
    openMilestone: function () {
      goTo(function () {
        var m = nextMilestone();
        if (m) { progress.path = m.path; saveProgress(); }
        renderPath();
      });
    },
    back: function () { goTo(goBack); },
    explainJokers: explainJokers,
    choosePath: renderWelcome,
    openThemes: function (id, back) { goTo(function () { renderThemes(id, back); }); },
    setTheme: setTheme,
    leavePath: leavePath,
    togglePath: togglePath,
    addPath: renderAddPath,
    erasePath: erasePath,
    editPath: editPath,
    namePath: function (name) { draft.name = name; draft.changed = true; },
    nameStage: function (i, name) { draft.subjects[i].label = name; draft.changed = true; },
    addStage: function () { addStage(); },
    removeStage: removeStage,
    moveStage: moveStage,
    moveDeck: moveDeck,
    removeDeck: removeDeck,
    pickDecks: pickDecks,
    openExample: openExample,
    toggleDeck: function (deckId) { toggleInDraft(chapterFor(findDeck(deckId)), "toggleDeck('" + deckId + "')"); },
    toggleExample: function (i, k) { var file = examples[i].file; toggleInDraft(exampleChapter(file, openedExamples[file][k]), "toggleExample(" + i + "," + k + ")"); },
    backToPath: function () { renderPathForm("#add-" + draft.at); },
    savePath: savePath,
    deletePath: deletePath,
    sendPath: sendPath,
    showPath: showPath,
    continueWith: continueWith,
    lightUp: function () { startOnLightingPath(); continueWith(progress.path); },
    openMission: renderMission,
    finishMission: finishMission,
    openLetter: renderLetter,
    openChapter: renderChapter,
    toggleChapter: toggleChapter,
    answerPause: function (subjectId, index, seen) { answerPause(subjectId, index, seen); renderToday(); },
    openChoice: renderChoice,
    startStep: startStep,
    startDaily: startDaily,
    answerDaily: answerDaily,
    revealDaily: revealDaily,
    gradeDaily: gradeDaily,
    showDailyHint: showDailyHint,
    showDailyChoices: showDailyChoices,
    submitDaily: submitDaily,
    startTodayTac: startTodayTac,
    nextDaily: nextDaily,
    openExam: renderExamIntro,
    startExam: startExam,
    answerExam: answerExam,
    goExam: goExam,
    finishExam: finishExam,
    wearHat: wearHat,
    renameProfile: renameProfile,
    addProfile: addProfile,
    switchProfile: switchProfile,
    removeProfile: removeProfile,
    exportBackup: exportBackup,
    install: install,
    newDeck: function () { renderDeckForm(null); },
    editDeck: renderDeckForm,
    saveDeck: saveDeck,
    deleteDeck: deleteDeck,
    openDeck: renderDeck,
    newCard: function (deckId) { renderCardForm(deckId, null); },
    editCard: renderCardForm,
    saveCard: saveCard,
    deleteCard: deleteCard,
    onCardTypeChange: onCardTypeChange,
    exportDeck: exportDeck,
    exportAll: exportAll,
    askImport: askImport,
    importExample: importExample,
    startStudy: function (deckId) { startStudy(deckId); },
    studyAhead: studyAhead,
    revealAnswer: revealAnswer,
    gradeCard: gradeCard,
    retryUnknown: retryUnknown,
    restartStudy: restartStudy,
    startQuiz: startQuiz,
    answerQuiz: answerQuiz,
    showQuizHint: showQuizHint,
    nextQuiz: nextQuiz,
    retryQuiz: retryQuiz,
    startTitiTac: startTitiTac,
    answerTitiTac: answerTitiTac,
    nextTitiTac: nextTitiTac,
    hostTitiTac: hostTitiTac,
    hostPlays: hostPlays,
    hostStart: hostStart,
    hostNext: hostNext,
    hostFinish: hostFinish,
    joinTitiTac: joinTitiTac,
    rejoinTitiTac: rejoinTitiTac,
    answerMulti: answerMulti,
    shareTitiTac: shareTitiTac,
    leaveMulti: leaveMulti,
    showJoin: function () { renderJoin(""); },
    startRiddles: startRiddles,
    submitGuess: submitGuess,
    nextClue: nextClue,
    giveUp: giveUp,
    nextRiddle: nextRiddle,
    enableReminders: enableReminders,
    testReminder: testReminder,
    disableReminders: disableReminders,
    copyPrompt: copyPrompt,
    listen: listen,
    toggleAi: toggleAi
  };

  // Un lien d'invitation (#titi-tac=CODE) ouvre directement l'écran « Rejoindre ».
  progress = sanitizeProgress(readJson(PROGRESS_KEY));
  cleanCustomPaths();
  startOnLightingPath();
  if (hashCode()) renderJoin(hashCode()); else renderToday();
  window.addEventListener("hashchange", function () {
    if (hashCode() && !multi && !moving) renderJoin(hashCode());
  });
  document.addEventListener("visibilitychange", multiKeepAwake);
  // Prévient les autres appareils quand la page se ferme ou se recharge.
  window.addEventListener("pagehide", function () { if (multi && multi.peer) multi.peer.destroy(); });
  window.addEventListener("beforeunload", function (e) {
    if (multi && multi.role === "host" && multi.live) e.preventDefault();
  });

  localStorage.removeItem("quiztiti.reminders"); // anciens rappels « à l'ouverture »
  syncReminders();

  // Enregistre le service worker (PWA : installable + fonctionne hors-ligne).
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* pas grave */ });
    });
  }

  // Charge la liste des paquets d'exemple embarqués avec le site.
  // Nécessite un serveur HTTP (GitHub Pages, python -m http.server…) ;
  // en ouverture directe du fichier (file://), la section est simplement absente.
  if (window.fetch && location.protocol !== "file:") {
    fetch("exemples/index.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (manifest) {
        if (Array.isArray(manifest) && manifest.length) {
          examples = manifest;
          if (view === "home") renderHome();
        }
      })
      .catch(function () { /* pas d'exemples : tant pis */ });
  }
})();

/* QuizTiti — les rappels : ce que disent Titi et Chouquette quand l'appli est fermée.
   Chargé par le service worker. L'appli y dépose l'état de chaque joueur
   (saveReminderState dans app.js), avec son thème (themes.js) ; rien de tout cela ne quitte l'appareil. */

(function () {
  "use strict";

  function dayNumber(str) {
    var p = str.split("-");
    return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }

  function dateStr(d) {
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
  }

  function joinNames(names) {
    return names.length > 1 ? names.slice(0, -1).join(", ") + " et " + names[names.length - 1] : names[0];
  }

  function themeOf(p) {
    return self.THEMES[p.theme] || self.THEMES[self.DEFAULT_THEME];
  }

  // Les répliques possibles pour un joueur qui n'a pas fait sa séance.
  function linesFor(p, today, evening) {
    var gap = p.last ? dayNumber(today) - dayNumber(p.last) : 0;
    var alive = p.last && gap - 1 <= p.freezes, n = alive ? p.streak : 0;
    var theme = themeOf(p).reminders;
    if (p.last && !alive) {
      return [
        theme.away,
        "Je ne dis pas que tu me manques. Je dis que j'ai compté : " + gap + " jours.",
        "J'ai gardé ta place. Et ton chapeau. Reviens quand tu veux, genre maintenant."
      ];
    }
    if (evening) {
      var night = ["L'oiseau de nuit, c'est moi, pas toi. Dix questions et au lit."];
      if (n > 1) {
        night.push("Titi dort déjà. Ta série de " + n + " jours, elle, t'attend.");
        night.push(p.freezes >= gap
          ? "Sans toi ce soir, je devrai jouer un joker. Ce serait dommage pour dix questions."
          : "Plus de joker en poche. Ta série de " + n + " jours compte sur toi.");
      }
      return night;
    }
    if (gap > 1) return ["Hier, personne. Ton joker tient la porte, mais dépêche-toi."];
    var lines = (theme.any || ["Dix questions, et je te laisse filer. Parole de ouistiti.", "J'ai compté : ça prend moins de temps que de choisir une vidéo."]).slice();
    if (n > 1) {
      lines.push("Ta série de " + n + " jours te regarde. Elle ne dit rien, mais elle te regarde.");
      lines.push(theme.missing);
    }
    if (p.path === "brevet") lines.push("Thalès a appelé. Il demande si tu te souviens de lui.");
    if (p.path === "sixieme") lines.push("Ulysse a mis dix ans à rentrer chez lui. Toi, il te reste dix questions.");
    if (p.path === "cinquieme") lines.push("Charlemagne t'attend. Il a dit : « Dix questions, et que ça saute. »");
    if (p.path === "quatrieme") lines.push("Pythagore t'attend au coin. L'angle est droit, tu ne peux pas le rater.");
    if (p.path === "informatique") lines.push("Le terminal clignote. Il attend ta commande.");
    if (p.path === "philo") lines.push("Une question t'attend. Elle a 2 600 ans, mais elle commence à s'impatienter.");
    if (p.path === "biais") lines.push("« Je le ferai demain. » Ce biais a un nom, et il a une fiche.");
    if (p.path === "vietnamien") lines.push("« Mười » veut dire dix. Il t'en reste exactement mười.");
    if (p.path === "tennis") lines.push("Égalité ! Il te manque dix questions pour prendre l'avantage.");
    if (p.path === "foot") lines.push("On joue le temps additionnel. Il te reste dix questions pour marquer.");
    if (p.path === "vin") lines.push("La cave t'attend. Dix questions, et pas une goutte.");
    var next = (p.goals || []).filter(function (g) { return g.start > today; })[0];
    if (next) {
      var left = dayNumber(next.start) - dayNumber(today);
      lines.push(next.name + " dans " + left + (left > 1 ? " jours" : " jour") + ". Dix questions, et c'est lui qui stresse.");
    }
    return lines;
  }

  // Le message à afficher : { title, body, who }. Change chaque jour.
  self.reminderMessage = function (players, now) {
    var today = dateStr(now), evening = now.getHours() >= 20;
    var waiting = players.filter(function (p) { return p.last !== today; });
    // Seul à être attendu : c'est la mascotte de son thème qui le prévient.
    var who = evening || (waiting.length === 1 && themeOf(waiting[0]).host === "chouquette") ? "chouquette" : "titi";
    var name = who === "chouquette" ? "Chouquette" : "Titi";
    if (!players.length) return { who: who, title: name + " t'attend", body: "Dix questions, et la journée est gagnée." };
    if (!waiting.length) {
      return { who: who, title: "C'est fait pour aujourd'hui", body: "Déjà fini ? Zut, j'avais préparé une remarque cinglante." };
    }
    var names = waiting.map(function (p) { return p.name; }).filter(Boolean);
    var title = players.length > 1 && names.length === waiting.length ? name + " attend " + joinNames(names) : name + " t'attend";
    if (waiting.length > 1) return { who: who, title: title, body: "Dix questions chacun, et la journée est gagnée." };
    var lines = linesFor(waiting[0], today, evening);
    return { who: who, title: title, body: lines[dayNumber(today) % lines.length] };
  };
})();

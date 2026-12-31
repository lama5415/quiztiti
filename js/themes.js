/* QuizTiti — les thèmes : comment un parcours montre la progression, en dessins et en mots.
   Un thème s'applique à n'importe quel parcours, même créé dans l'appli : il ne connaît donc
   ni les matières ni les chapitres. Chargé aussi par le service worker, pour les rappels.

   name, summary : pour le choix du thème.
   title         : début du nom du parcours, suivi de son « of » (parcours.js) ; sans title,
                   le parcours garde le sien.
   day(state)    : le dessin d'un jour, "lit" (réussi), "off" ou "frozen" (sauvé par un joker).
   chapter(n)    : le dessin d'un chapitre, de 0 (jamais ouvert) à 4 (tout su).
   scene()       : le décor, derrière les mascottes.
   words         : les textes. today désigne le jour à réussir et suit « pour » ou « : » ;
                   il doit rester masculin singulier, car on écrit « il attend » ensuite.
   lines         : ce que disent Titi et Chouquette. reminders : idem, appli fermée.

   Tous les dessins de jour et de chapitre tiennent dans 48 x 72, sur fond de nuit. */

(function () {
  "use strict";

  function mark(cls, body) {
    return '<svg class="mark ' + cls + '" viewBox="0 0 48 72" aria-hidden="true">' + body + '</svg>';
  }

  function scene(body) {
    return '<svg class="scene" viewBox="0 0 390 196" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + body + '</svg>';
  }

  /* ---------------- Les réverbères ---------------- */

  function lamp(state) {
    return mark("lamp " + state,
      '<circle class="halo" cx="24" cy="25" r="23"/>' +
      '<path class="post" d="M24 40V69M15 69H33"/>' +
      '<path class="glass" d="M14 14H34L30 40H18Z"/><path class="roof" d="M12 14L24 4L36 14Z"/>');
  }

  // Un immeuble de six fenêtres. L'ordre dans lequel elles s'allument n'est pas régulier exprès.
  var WINDOWS = [[27, 37], [12, 26], [27, 48], [12, 48], [27, 26], [12, 37]];
  var LIT = [0, 1, 3, 5, 6];

  function building(n) {
    var full = n === 4;
    return mark("building",
      (full ? '<circle cx="24" cy="38" r="24" fill="#54489a"/>' : '') +
      '<path d="M31 18V8H37V18Z" fill="#cf6b4d"/>' +
      (n ? '<path d="M34 6C31 4 37 3 34 0" stroke="#a7a0ea" stroke-width="2" stroke-linecap="round" fill="none"/>' : '') +
      '<path d="M4 22L10 13H38L44 22Z" fill="#a7a0ea"/><path d="M7 22H41V69H7Z" fill="' + (full ? "#7a6fd6" : "#5a4fb4") + '"/>' +
      WINDOWS.map(function (w, i) {
        return '<rect x="' + w[0] + '" y="' + w[1] + '" width="9" height="8" rx="1.5" fill="' + (i < LIT[n] ? "#ffc93c" : "#241c63") + '"/>';
      }).join("") +
      // Tout est su : Titi est à sa fenêtre.
      (full ? '<path d="M12.5 34v-3.500a4 4 0 0 1 8 0V34Z" fill="#5a4134"/><circle cx="12.5" cy="29" r="1.7" fill="#fffaf0"/><circle cx="20.5" cy="29" r="1.7" fill="#fffaf0"/><ellipse cx="16.5" cy="31.5" rx="2.7" ry="2.2" fill="#f6cfa6"/>' : '') +
      '<path d="M20 69V62A4 4 0 0 1 28 62V69Z" fill="' + (full ? "#ffc93c" : "#241c63") + '"/><path d="M3 69H45" stroke="#a7a0ea" stroke-width="4" stroke-linecap="round"/>');
  }

  function roofs() {
    return scene('<path d="M0 196V160H40V146H52V160H96L112 138H190L206 160V196Z" fill="#2a2368"/>' +
      '<path d="M190 196V176L212 160H390V196Z" fill="#3b3390"/><path d="M330 160V140H362V160Z" fill="#3b3390"/>' +
      '<path d="M334 140V128H342V140ZM350 140V128H358V140Z" fill="#cf6b4d"/>' +
      '<path d="M126 196V160H146V196ZM160 196V160H180V196Z" fill="#ffc93c"/>' +
      '<path d="M24 176H40V196H24ZM62 176H78V196H62Z" fill="#403799"/>');
  }

  /* ---------------- La bananeraie ---------------- */

  var SOIL = '<path d="M5 70Q8 62 24 62Q40 62 43 70Z" fill="#9a6a45"/>';

  // Une feuille qui part de (x, y), longue de « size » et tournée de « angle » degrés ;
  // side : 1 à droite, -1 à gauche.
  function leaf(x, y, size, angle, side, color) {
    var k = size / 24;
    return '<g transform="translate(' + x + " " + y + ") scale(" + side * k + " " + k + ") rotate(" + angle + ')">' +
      '<path d="M0 0C4 -9 17 -10 25 3C16 5 6 6 0 0Z" fill="' + color + '"/><path d="M1 0C8 -4 15 -3 22 2" stroke="#2c7a43" stroke-width="1.5" fill="none"/></g>';
  }

  var GREEN = "#5cc46d", DEEP = "#43a558";

  function bananaPlant(n) {
    if (!n) {
      return mark("plant", SOIL + '<path d="M19 60C19 54 23 51 27 52C30 54 29 61 24 63C21 63 19 62 19 60Z" fill="#e2b184" stroke="#6d4a2e" stroke-width="1.5"/>');
    }
    if (n === 1) {
      return mark("plant", '<path d="M24 65V50" stroke="#8ccf6a" stroke-width="4" stroke-linecap="round"/>' + SOIL +
        leaf(24, 51, 15, -28, 1, GREEN) + leaf(24, 51, 15, -28, -1, DEEP));
    }
    // Le tronc monte à chaque niveau, avec toujours plus de feuilles.
    var top = n === 2 ? 40 : n === 3 ? 27 : 23, size = n === 2 ? 19 : 23;
    return mark("plant",
      (n === 4 ? '<circle cx="24" cy="32" r="24" fill="#54489a"/>' : '') +
      '<path d="M21 66L22 ' + top + 'H26L28 66Z" fill="#8ccf6a"/><path d="M21.5 56H27M21.8 48H26.5" stroke="#5f9d48" stroke-width="1.5"/>' + SOIL +
      leaf(24, top, size, 22, 1, DEEP) + leaf(24, top, size, 22, -1, DEEP) +
      leaf(24, top, size, -22, 1, GREEN) + leaf(24, top, size, -22, -1, GREEN) +
      (n > 2 ? leaf(24, top, size - 4, -66, 1, DEEP) + leaf(24, top, size - 4, -66, -1, GREEN) : '') +
      (n === 3 ? '<path d="M25 28Q35 28 35 38" stroke="#8ccf6a" stroke-width="2.5" fill="none"/><path d="M35 37C40 42 39 49 35 53C31 49 30 42 35 37Z" fill="#c2559b"/>' : '') +
      (n === 4 ? '<path d="M25 24Q35 25 35 34" stroke="#8ccf6a" stroke-width="2.5" fill="none"/>' + bunch(35, 34) : ''));
  }

  // Le régime : deux rangs de bananes, accrochés en (x, y).
  function bunch(x, y) {
    var hand = function (dy, k) {
      return [-1, 1].map(function (side) {
        return '<path transform="translate(' + x + " " + (y + dy) + ") scale(" + side * k + " " + k + ')" d="M0 0C6 1 10 5 9 12C8 14 6 13 6 11C5 7 3 5 0 5Z"/>';
      }).join("") + '<path transform="translate(' + x + " " + (y + dy) + ") scale(" + k + ')" d="M-3 0H3C4 5 3 10 1 13H-1C-3 10 -4 5 -3 0Z"/>';
    };
    return '<g fill="#ffc93c" stroke="#b27c10" stroke-width="1.2" stroke-linejoin="round">' + hand(9, .85) + hand(0, 1) + '</g>';
  }

  // L'arrosage : une goutte sur une pousse. Avec un joker, c'est un nuage qui s'en est chargé.
  function watering(state) {
    var wet = state !== "off", green = wet ? GREEN : "#8f88c9", stem = wet ? "#8ccf6a" : "#8f88c9";
    var sprout = '<path d="M24 70V' + (wet ? 58 : 61) + '" stroke="' + stem + '" stroke-width="3" stroke-linecap="round"/>' +
      leaf(24, wet ? 60 : 61, 13, wet ? -25 : 20, 1, green).replace("#2c7a43", wet ? "#2c7a43" : "#5a4fb4") +
      leaf(24, wet ? 60 : 61, 13, wet ? -25 : 20, -1, green).replace("#2c7a43", wet ? "#2c7a43" : "#5a4fb4") +
      '<path d="M12 70H36" stroke="' + (wet ? "#9a6a45" : "#a7a0ea") + '" stroke-width="3" stroke-linecap="round"/>';
    var above = state === "frozen"
      ? '<circle class="halo" cx="24" cy="25" r="23" fill="#2f4a86"/><path d="M12 28A8 8 0 0 1 13 12A11 11 0 0 1 34 11A8.5 8.5 0 0 1 36 28Z" fill="#dfeaff"/>' +
        '<path d="M15 34L13 41M24 34L22 41M33 34L31 41" stroke="#9ad4ff" stroke-width="3" stroke-linecap="round"/>'
      : (wet ? '<circle class="halo" cx="24" cy="25" r="23" fill="#2f5aa6"/>' : '') +
        '<g class="fall"><path d="M24 5C31 15 37 21 37 29A13 13 0 0 1 11 29C11 21 17 15 24 5Z" ' +
        (wet ? 'fill="#6cc5ff"/><path d="M17 29A7 7 0 0 0 23 36" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>' : 'fill="#2a2368" stroke="#a7a0ea" stroke-width="2.5" stroke-linejoin="round"/>') + '</g>';
    return mark("watering " + state, above + sprout);
  }

  function grove() {
    var fan = function (x, y, k, color) {
      return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')" fill="' + color + '"><path d="M-3 0L-2 -60H2L4 0Z"/>' +
        [[1, 30], [1, -10], [1, -50], [-1, 30], [-1, -10], [-1, -50]].map(function (l) {
          return '<path transform="translate(0 -60) scale(' + l[0] + ' 1) rotate(' + l[1] + ')" d="M0 0C8 -18 34 -20 50 6C32 10 12 12 0 0Z"/>';
        }).join("") + '</g>';
    };
    return scene(fan(44, 176, 1.15, "#2a4a6e") + fan(352, 178, 1.3, "#2a4a6e") + fan(196, 172, .9, "#263f68") +
      '<path d="M0 196V168Q60 150 130 164T270 160T390 166V196Z" fill="#2b5a5c"/><path d="M0 196V182Q90 170 190 180T390 178V196Z" fill="#37705f"/>');
  }

  self.DEFAULT_THEME = "rue";
  self.THEMES = {
    rue: {
      name: "Les réverbères",
      summary: "Chaque jour réussi allume un réverbère. Chaque chapitre est un immeuble dont les fenêtres s'éclairent.",
      day: lamp, chapter: building, scene: roofs,
      words: {
        today: "le réverbère du jour",
        act: "allumer le réverbère du jour",
        done: "ton réverbère est allumé",
        first: "Premier réverbère allumé",
        start: "Allume ta rue",
        rule: "Chaque chapitre est un immeuble : ses fenêtres s'allument quand tu sais ses fiches.",
        grown: "De nouvelles fenêtres s'allument", full: "Un immeuble tout allumé"
      },
      lines: {
        asleep: "Réverbère allumé. Tu peux dormir tranquille.",
        freeze: "Hier, personne. J'ai joué ton joker, on n'en parle plus.",
        away: ["Tiens, un revenant. On rallume la rue ?", "La rue est toute noire. Dix questions et c'est réparé."],
        any: [],
        custom: "Cette rue, elle n'est sur aucun plan. J'adore."
      },
      reminders: {
        away: "La rue est toute noire. Dix questions et c'est réparé.",
        missing: "Il manque un réverbère dans ta rue. Devine lequel."
      }
    },

    bananier: {
      name: "La bananeraie du savoir",
      title: "La bananeraie",
      summary: "Chaque jour réussi est un arrosage. Chaque chapitre est un bananier qui pousse, de la graine aux bananes.",
      day: watering, chapter: bananaPlant, scene: grove,
      words: {
        today: "l'arrosage du jour",
        act: "arroser la bananeraie",
        done: "ta bananeraie est arrosée",
        first: "Premier arrosage",
        start: "Arrose ta bananeraie",
        rule: "Chaque chapitre est un bananier : il pousse quand tu sais ses fiches.",
        grown: "Ça a poussé", full: "Des bananes bien mûres"
      },
      lines: {
        asleep: "Tout est arrosé. Ça pousse pendant que tu dors.",
        freeze: "Hier, personne. Heureusement, il a plu : j'ai joué ton joker.",
        away: ["Tiens, un revenant. Rien n'a fané, j'ai surveillé.", "Il fait un peu soif, par ici. Dix questions et ça repart."],
        any: ["J'ai compté les bananes. Par conscience professionnelle.", "Un bananier, ça ne pousse pas en tirant dessus. Dix questions, ça suffit."],
        custom: "Cette variété de bananier, elle n'est dans aucun livre. J'adore."
      },
      reminders: {
        away: "Il fait un peu soif, par ici. Dix questions et ça repart.",
        missing: "Un bananier a soif. Je dis ça pour lui, pas pour les bananes."
      }
    }
  };
})();

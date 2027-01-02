/* QuizTiti — les thèmes : comment un parcours montre la progression, en dessins et en mots.
   Un thème s'applique à n'importe quel parcours, même créé dans l'appli : il ne connaît donc
   ni les matières ni les chapitres. Chargé aussi par le service worker, pour les rappels.

   name, summary : pour le choix du thème.
   title         : début du nom du parcours, suivi de son « of » (parcours.js) ; sans title,
                   le parcours garde le sien.
   day(state)    : le dessin d'un jour, "lit" (réussi), "off" ou "frozen" (sauvé par un joker).
   chapter(n)    : le dessin d'un chapitre, de 0 (jamais ouvert) à 4 (tout su).
   scene()       : le décor, derrière les mascottes.
   host          : qui parle le jour, "titi" par défaut. Le soir, c'est toujours Chouquette.
   words         : les textes. today désigne le jour à réussir et suit « pour » ou « : » ;
                   feminine : à préciser si ce nom est féminin, pour écrire « elle attend ».
   lines         : ce que dit la mascotte ; ce qui manque est repris de VOICE, plus bas.
                   {n} : la série (« 5 jours »), {step} : la matière qui reste.
                   good est dit par l'hôte, bad par Chouquette. Sans filet (réponse à écrire), l'hôte
                   dit dare avant, et dared à la place de good.
   reminders     : idem, appli fermée. any remplace les répliques ordinaires.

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

  /* ---------------- Le nid de Chouquette ---------------- */

  var NEST = '<path d="M5 57H43C43 66 36 70 24 70C12 70 5 66 5 57Z" fill="#8a5a3a"/>' +
    '<path d="M3 58L45 57M6 63L41 61M11 67L37 66M8 55L16 60M40 54L31 60" stroke="#c08a55" stroke-width="2" stroke-linecap="round"/>';
  var EGG = "M24 27C32 27 38 40 38 48C38 57 32 62 24 62C16 62 10 57 10 48C10 40 16 27 24 27Z";

  // Deux grands yeux ; k : leur taille.
  function owlEyes(y, gap, k) {
    return [-1, 1].map(function (side) {
      var x = 24 + side * gap;
      return '<circle cx="' + x + '" cy="' + y + '" r="' + 5.5 * k + '" fill="#fff6e8"/><circle cx="' + x + '" cy="' + y + '" r="' + 3.2 * k + '" fill="#1b1640"/><circle cx="' + (x + 1.1 * k) + '" cy="' + (y - 1.2 * k) + '" r="' + 1.1 * k + '" fill="#fff"/>';
    }).join("");
  }

  function beak(y, k) {
    return '<path transform="translate(24 ' + y + ") scale(" + k + ')" d="M-2.5 0Q0 -1.5 2.5 0L0 5Z" fill="#ff9d6b"/>';
  }

  // De l'œuf à la chouette savante.
  function owl(n) {
    if (n < 2) {
      return mark("owl", '<path d="' + EGG + '" fill="#fbe6c6"/><g fill="#dcb98a"><circle cx="17" cy="51" r="1.8"/><circle cx="31" cy="53" r="1.5"/><circle cx="29" cy="' + (n ? 56 : 36) + '" r="2"/><circle cx="19" cy="' + (n ? 55 : 41) + '" r="1.5"/></g>' +
        // Fêlé : on voit déjà ses yeux.
        (n ? '<path d="M11 43L15 39L19 43L24 38L29 43L33 39L37 43L37.5 47L33 51L29 47L24 51L19 47L15 51L10.5 47Z" fill="#5a3a22"/>' + owlEyes(45, 5, .62) : '') + NEST);
    }
    if (n === 2) {
      return mark("owl", '<path d="M24 30C34 30 39 38 39 47C39 57 33 62 24 62C15 62 9 57 9 47C9 38 14 30 24 30Z" fill="#e0a765"/>' +
        '<path d="M11 34C11 24 17 19 24 19C31 19 37 24 37 34L33 31L29 35L24 31L19 35L15 31Z" fill="#fbe6c6"/>' +
        owlEyes(43, 6, 1) + beak(47, 1) + NEST);
    }
    // Jeune, puis adulte : elle se tient debout sur le nid.
    var top = n === 3 ? 21 : 12, full = n === 4;
    return mark("owl",
      (full ? '<circle cx="24" cy="32" r="24" fill="#54489a"/>' : '') +
      '<g transform="translate(24 60) scale(' + (full ? 1 : .82) + ') translate(-24 -60)">' +
      '<path d="M10 25L9 10L20 17H28L39 10L38 25Z" fill="#a8682c"/>' +
      '<path d="M24 14C36 14 41 26 41 39C41 53 35 61 24 61C13 61 7 53 7 39C7 26 12 14 24 14Z" fill="#cf8d47"/>' +
      '<path d="M24 38C31 38 34 43 34 49C34 56 30 60 24 60C18 60 14 56 14 49C14 43 17 38 24 38Z" fill="#fbe6c6"/>' +
      '<path d="M20 46l2 2l2-2l2 2l2-2M18 52l2 2l2-2l2 2l2-2l2 2l2-2" stroke="#cf8d47" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M8 33C3 42 5 53 13 57C17 49 15 39 8 33ZM40 33C45 42 43 53 35 57C31 49 33 39 40 33Z" fill="#a8682c"/>' +
      owlEyes(28, 7, 1.2) + beak(32, 1.2) +
      (full ? '<g fill="none" stroke="#ffc93c" stroke-width="2"><circle cx="17" cy="28" r="7.5"/><circle cx="31" cy="28" r="7.5"/></g>' : '') + '</g>' +
      '<path d="M5 58H43C43 66 36 70 24 70C12 70 5 66 5 58Z" fill="#8a5a3a"/><path d="M3 59L45 58M6 64L41 62M11 67L37 66" stroke="#c08a55" stroke-width="2" stroke-linecap="round"/>');
  }

  var STAR = "M24 9L30.2 22.500L45 24.300L34 34.300L36.9 48.900L24 41.600L11.1 48.900L14 34.300L3 24.300L17.8 22.500Z";

  // Une étoile par jour. Avec un joker, c'est la lune qui a veillé.
  function star(state) {
    if (state === "frozen") {
      return mark("star frozen", '<circle class="halo" cx="24" cy="30" r="23" fill="#2f4a86"/><path d="M30 12A19 19 0 1 0 42 40A16 16 0 0 1 30 12Z" fill="#9ad4ff"/>');
    }
    return mark("star " + state, state === "lit"
      ? '<circle class="halo" cx="24" cy="30" r="24" fill="#54489a"/><path class="glass" d="' + STAR + '" fill="#ffc93c" stroke="#ffc93c" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M6 58V66M2 62H10M41 56V62M38 59H44" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round"/>'
      : '<path d="' + STAR + '" fill="#2a2368" stroke="#a7a0ea" stroke-width="2.5" stroke-linejoin="round"/>');
  }

  function forest() {
    var fir = function (x, y, k, color) {
      return '<path transform="translate(' + x + " " + y + ") scale(" + k + ')" d="M-4 0V-14H-30L-14 -40H-22L-8 -66H-14L0 -92L14 -66H8L22 -40H14L30 -14H4V0Z" fill="' + color + '"/>';
    };
    return scene(fir(28, 180, 1.3, "#2a2368") + fir(98, 178, .9, "#2a2368") + fir(208, 178, 1.1, "#2a2368") + fir(372, 180, 1.4, "#2a2368") +
      '<g fill="#ffe9a8"><circle cx="66" cy="62" r="2.5"/><circle cx="140" cy="92" r="2"/><circle cx="164" cy="60" r="2.5"/><circle cx="12" cy="42" r="2"/><circle cx="252" cy="70" r="2"/></g>' +
      '<path d="M0 196V172Q90 156 200 168T390 164V196Z" fill="#3b3390"/>');
  }

  /* ---------------- Les paris de Titi ---------------- */

  // Sa tête sur la photo : moqueuse, sceptique, inquiète, vexée, puis il applaudit, à contrecœur.
  var FACES = [
    { back: "#8f88c9", eyes: '<path d="M14.5 27Q17 23.5 19.5 27M28.5 27Q31 23.5 33.5 27"/>', mouth: '<path d="M17 32.500H31Q30 40.5 24 40.500Q18 40.5 17 32.500Z" fill="#7a2f2a" stroke="none"/><path d="M18 32.500H30V34.500H18Z" fill="#fff" stroke="none"/>' },
    { back: "#7fa8d9", eyes: '<circle cx="17" cy="27" r="2.5" fill="#1b1640" stroke="none"/><circle cx="31" cy="27" r="2.5" fill="#1b1640" stroke="none"/><path d="M13.5 23.500H20.500M27.5 20Q31 17.5 34.5 20.5"/>', mouth: '<path d="M19 36L29 34.5"/>' },
    { back: "#6bc0b5", eyes: '<circle cx="17" cy="27" r="3.6" fill="#fff" stroke="none"/><circle cx="31" cy="27" r="3.6" fill="#fff" stroke="none"/><circle cx="17" cy="27.5" r="1.7" fill="#1b1640" stroke="none"/><circle cx="31" cy="27.5" r="1.7" fill="#1b1640" stroke="none"/>', mouth: '<path d="M17.5 36Q19.5 33.5 21.7 36T26 36T30.5 36"/>', more: '<path d="M39 12C41.5 16 42.5 17.5 42.5 19.500A3.5 3.5 0 0 1 35.5 19.500C35.5 17.5 36.5 16 39 12Z" fill="#e4f5ff" stroke="#3b8ec4" stroke-width="1"/>' },
    { back: "#f08a6c", eyes: '<path d="M13.5 23.500L20 26.500M34.5 23.500L28 26.5"/><circle cx="17.5" cy="28.5" r="2" fill="#1b1640" stroke="none"/><circle cx="30.5" cy="28.5" r="2" fill="#1b1640" stroke="none"/>', mouth: '<path d="M19 38Q24 32.5 29 38"/>', cheeks: "#e2543f" },
    { back: "#ffc93c", eyes: '<path d="M14 24.500H20M28 24.500H34"/><circle cx="19" cy="27.5" r="2.3" fill="#1b1640" stroke="none"/><circle cx="33" cy="27.5" r="2.3" fill="#1b1640" stroke="none"/>', mouth: '<path d="M20 35.500Q25 37 28 33.5"/>',
      more: '<g fill="#f3c79c" stroke="#8a4a36" stroke-width="1.2"><path d="M12 53L15 42Q18 39.5 20 43L23 52Z"/><path d="M36 53L33 42Q30 39.5 28 43L25 52Z"/></g><path d="M24 38.500V41M19.5 37.500L20.5 40M28.5 37.500L27.5 40" stroke="#8a4a36" stroke-width="1.5"/>' }
  ];

  function photo(n) {
    var f = FACES[n], full = n === 4, tuft = "M13 16L5 12L7 17L2 18L6 23L2 27L7 29L5 34L13 33Z";
    return mark("photo", (full ? '<circle cx="24" cy="36" r="24" fill="#54489a"/>' : '') +
      '<g transform="rotate(' + [-4, 3, -3, 4, -3][n] + ' 24 36)"><rect x="1.5" y="5" width="45" height="60" rx="3" fill="#fffaf0"/>' +
      '<rect x="4.5" y="8" width="39" height="45" fill="' + f.back + '"/>' +
      '<g transform="translate(24 53) scale(.85) translate(-24 -53)"><path d="M11 53C11 45 17 41 24 41C31 41 37 45 37 53Z" fill="#8f7461"/>' +
      '<g fill="#fffaf0" stroke="#fffaf0" stroke-width="1.5" stroke-linejoin="round"><path d="' + tuft + '"/><path d="' + tuft + '" transform="translate(48 0) scale(-1 1)"/></g>' +
      '<path d="M24 10C34 10 39 17 39 26C39 36 33 43 24 43C15 43 9 36 9 26C9 17 14 10 24 10Z" fill="#5a4134"/>' +
      '<path d="M24 21C21 17 11.5 18 11.5 27C11.5 31 14 33 15.5 34C17 39 20 41.5 24 41.500C28 41.5 31 39 32.5 34C34 33 36.5 31 36.5 27C36.5 18 27 17 24 21Z" fill="#f6cfa6"/>' +
      '<path d="M24 13C27 16 27 19 24 22C21 19 21 16 24 13Z" fill="#fffaf0"/>' +
      (f.cheeks ? '<circle cx="15" cy="33" r="3.2" fill="' + f.cheeks + '"/><circle cx="33" cy="33" r="3.2" fill="' + f.cheeks + '"/>' : '') +
      '<path d="M22.3 29.500H25.700L24 31.500Z" fill="#8a4a36"/>' +
      '<g fill="none" stroke="#1b1640" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + f.eyes + f.mouth + (f.more || "") + '</g></g>' +
      // Au bas de la photo, une coche par niveau gagné.
      [0, 1, 2, 3].map(function (i) { return '<circle cx="' + (12 + i * 8) + '" cy="59" r="2.3" fill="' + (i < n ? "#4a3fd6" : "#dcd9f5") + '"/>'; }).join("") + '</g>');
  }

  // Le pari du jour : un ticket. Avec un joker, Titi décrète que ça ne comptait pas.
  function ticket(state) {
    var lit = state === "lit", paper = "M8 6H40V62L35 57L29.5 62L24 57L18.5 62L13 57L8 62Z";
    if (state === "off") {
      return mark("ticket off", '<path d="' + paper + '" fill="#2a2368" stroke="#a7a0ea" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M18 25C18 17 30 17 30 25C30 30 24 30 24 36" stroke="#a7a0ea" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="24" cy="44" r="2.6" fill="#a7a0ea"/>');
    }
    return mark("ticket " + state, '<circle class="halo" cx="24" cy="33" r="24" fill="' + (lit ? "#54489a" : "#2f4a86") + '"/>' +
      '<g transform="rotate(' + (lit ? 5 : -5) + ' 24 34)"><path class="glass" d="' + paper + '" fill="' + (lit ? "#ffc93c" : "#cfe6ff") + '"/>' +
      (lit ? '<path d="M15 30L22 37L34 21" stroke="#1b1640" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M15 47H33" stroke="#c9921a" stroke-width="3" stroke-linecap="round"/>'
        : '<path d="M24 16L27.5 24L36 25L29.7 30.700L31.5 39L24 34.700L16.5 39L18.3 30.700L12 25L20.5 24Z" fill="#4a7fc4"/><path d="M15 47H33" stroke="#8db6e4" stroke-width="3" stroke-linecap="round"/>') + '</g>');
  }

  // Une fête foraine, pour les paris.
  function fair() {
    var tent = function (x, y, k, a, b) {
      return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')"><path d="M-46 0V-40H46V0Z" fill="' + a + '"/><path d="M-30 0V-40H-15V0ZM0 0V-40H15V0ZM30 0V-40H46V0Z" fill="' + b + '"/>' +
        '<path d="M-52 -40L0 -84L52 -40Z" fill="' + b + '"/><path d="M-26 -40L0 -84L0 -40ZM26 -40L0 -84L52 -40Z" fill="' + a + '"/><path d="M0 -84V-98L14 -92L0 -87" fill="#cf6b4d" stroke="#cf6b4d" stroke-width="2" stroke-linejoin="round"/></g>';
    };
    return scene(tent(56, 180, 1.150, "#3b3390", "#2a2368") + tent(340, 180, 1.250, "#3b3390", "#2a2368") + tent(186, 178, .8, "#332b7a", "#2a2368") +
      '<path d="M0 88Q30 96 56 84Q124 142 186 100Q262 130 340 76Q370 84 390 78" stroke="#5a50b8" stroke-width="2" fill="none"/>' +
      '<g fill="#ffc93c"><circle cx="22" cy="94" r="3.5"/><circle cx="84" cy="107" r="3.5"/><circle cx="112" cy="117" r="3.5"/><circle cx="142" cy="118" r="3.5"/><circle cx="218" cy="110" r="3.5"/><circle cx="252" cy="111" r="3.5"/><circle cx="364" cy="83" r="3.5"/></g>' +
      '<path d="M0 196V178H390V196Z" fill="#403799"/>');
  }

  /* ---------------- Les voix ---------------- */

  // Le ton de Titi, commun aux thèmes qui n'ont pas le leur.
  var VOICE = {
    proud: ["Déjà fini ? Zut, j'avais préparé une remarque cinglante.", "C'est plié pour aujourd'hui. Va jouer, moi je mange une banane.", "Bien joué. Je n'ai plus rien à râler, c'est vexant."],
    asleep: ["C'est fait pour aujourd'hui. Au lit, moi je veille."],
    night: ["L'oiseau de nuit, c'est moi, pas toi. Dix questions et au lit.", "Titi dort déjà. Ta série de {n}, elle, t'attend."],
    firstNight: "Titi dort déjà. Je m'occupe de toi : dix questions, tout doucement.",
    first: "Dix questions, et je te laisse filer. Parole de ouistiti.",
    lastMix: "Plus que la séance en vrac, et la banane est à moi.",
    lastStep: "Il ne te reste que ça : {step}. Tu le gardais pour la fin, avoue.",
    any: [
      "Dix questions, et je te laisse filer. Parole de ouistiti.",
      "Ta série de {n} te regarde. Elle ne dit rien, mais elle te regarde.",
      "J'ai compté : ça prend moins de temps que de choisir une vidéo.",
      "Je parie une banane que tu fais 10 sur 10."
    ],
    good: ["Dans le mille.", "Pile !", "Exact.", "Ça, c'est su.", "Propre."],
    bad: ["Pas grave, on la retente à la fin.", "Raté, mais c'est comme ça qu'on retient."],
    dare: ["Plus de choix, plus de filet. Je parie que tu sèches.", "La reconnaître, c'est facile. L'écrire, je demande à voir.", "J'ai caché les réponses. Je parie que tu les cherches."],
    dared: ["Écrit sans filet. J'ai perdu mon pari.", "Sans les choix ? Bon. Chapeau.", "Et de tête, en plus. Ça, c'est su pour de bon."]
  };

  function voice(own) {
    Object.keys(VOICE).forEach(function (k) { if (!own[k]) own[k] = VOICE[k]; });
    return own;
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
      lines: voice({
        asleep: VOICE.asleep.concat("Réverbère allumé. Tu peux dormir tranquille."),
        freeze: "Hier, personne. J'ai joué ton joker, on n'en parle plus.",
        away: ["Tiens, un revenant. On rallume la rue ?", "La rue est toute noire. Dix questions et c'est réparé."],
        custom: "Cette rue, elle n'est sur aucun plan. J'adore."
      }),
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
      lines: voice({
        asleep: VOICE.asleep.concat("Tout est arrosé. Ça pousse pendant que tu dors."),
        freeze: "Hier, personne. Heureusement, il a plu : j'ai joué ton joker.",
        away: ["Tiens, un revenant. Rien n'a fané, j'ai surveillé.", "Il fait un peu soif, par ici. Dix questions et ça repart."],
        any: VOICE.any.concat("J'ai compté les bananes. Par conscience professionnelle.", "Un bananier, ça ne pousse pas en tirant dessus. Dix questions, ça suffit."),
        custom: "Cette variété de bananier, elle n'est dans aucun livre. J'adore."
      }),
      reminders: {
        away: "Il fait un peu soif, par ici. Dix questions et ça repart.",
        missing: "Un bananier a soif. Je dis ça pour lui, pas pour les bananes."
      }
    },

    nid: {
      name: "La sagesse de Chouquette",
      title: "Le nid",
      host: "chouquette",
      summary: "Chaque jour réussi allume une étoile. Chaque chapitre est un œuf, d'où sort une chouette de plus en plus savante.",
      day: star, chapter: owl, scene: forest,
      words: {
        today: "l'étoile du jour", feminine: true,
        act: "allumer l'étoile du jour",
        done: "ton étoile brille",
        first: "Première étoile",
        start: "Allume une étoile",
        rule: "Chaque chapitre est un œuf. Plus tu sais de fiches, plus la chouette grandit.",
        grown: "Ça bouge dans le nid", full: "Une chouette savante"
      },
      lines: voice({
        proud: ["Une étoile de plus. Le ciel te remercie, et moi aussi.", "C'est fait. Ce qu'on laisse reposer se retient mieux.", "Bien travaillé. Titi dit qu'il n'a rien vu. Moi, j'ai tout vu."],
        asleep: VOICE.asleep.concat("Une étoile de plus. Dors : la nuit range ce que tu as appris."),
        freeze: "Hier, pas d'étoile. La lune a veillé à ta place : j'ai joué ton joker.",
        away: ["Te revoilà. Le ciel n'a pas bougé, il t'attendait.", "On n'oublie jamais tout. Dix questions, et ça revient."],
        first: "Dix questions, sans te presser. Une chouette ne court jamais.",
        lastMix: "Plus que la séance en vrac. Mélanger, c'est comme ça qu'on retient.",
        lastStep: "Il ne te reste que ça : {step}. On finit toujours par la plus haute branche.",
        any: [
          "Dix questions, sans te presser. Une chouette ne court jamais.",
          "Ta série de {n} brille. On la voit d'ici.",
          "Un peu chaque jour vaut mieux que beaucoup la veille.",
          "Personne ne peut te prendre ce que tu sais. Même pas Titi, qui prend tout."
        ],
        custom: "Ce nid, c'est toi qui l'as construit. Ce sont les plus solides.",
        good: ["Juste.", "Bien vu.", "Exact. Rien ne t'échappe.", "Hou, joli.", "C'est bien ça."],
        bad: ["Se tromper, c'est apprendre où regarder. On la retente à la fin.", "Pas encore. On la retente à la fin."],
        dare: ["Celle-ci, tu la connais. Cherche-la dans ta mémoire, sans te presser.", "Sans les choix, cette fois. C'est en cherchant qu'on retient."],
        dared: ["Tu ne l'as pas reconnue : tu l'as retrouvée. C'est bien mieux.", "De mémoire, et juste. Elle ne s'envolera plus."]
      }),
      reminders: {
        any: ["Dix questions, sans te presser. Une chouette ne court jamais.", "Un peu chaque jour vaut mieux que beaucoup la veille."],
        away: "On n'oublie jamais tout. Dix questions, et ça revient.",
        missing: "Il manque une étoile dans ton ciel. Devine laquelle."
      }
    },

    // Titi conteste tout, mais ne se moque jamais de l'élève : c'est toujours lui, le ridicule.
    paris: {
      name: "La mauvaise foi de Titi",
      title: "Les paris",
      summary: "Chaque jour, Titi parie contre toi, et il perd. À chaque chapitre su, il fait un peu moins le malin sur la photo.",
      day: ticket, chapter: photo, scene: fair,
      words: {
        today: "le pari du jour",
        act: "gagner le pari du jour",
        done: "ton pari est gagné",
        first: "Premier pari gagné",
        start: "Fais perdre Titi",
        rule: "Titi parie que tu n'y arriveras pas. Plus tu sais de fiches, moins il fait le malin.",
        grown: "Titi fait moins le malin", full: "Titi applaudit, à contrecœur"
      },
      lines: voice({
        proud: ["Tu as gagné ? J'avais parié contre moi. Donc moi aussi.", "D'accord, tu as gagné. Mais j'avais le soleil dans les yeux.", "Déjà fini ? Je l'avais prédit. Juste après."],
        asleep: VOICE.asleep.concat("Pari gagné. Titi dit qu'il dormait, donc que ça ne compte pas. Ça compte."),
        freeze: "Hier ? Ça ne comptait pas. J'ai joué ton joker, et personne n'a rien vu.",
        away: ["Te revoilà ! Je l'avais parié. Enfin, j'avais parié l'inverse.", "Sans toi, je gagne tous mes paris. C'est d'un ennui. Dix questions ?"],
        night: ["Titi dort. Il dit qu'il a déjà gagné le pari du jour. Dix questions, et il a perdu.", "Titi ne croit pas à ta série de {n}. Moi, si. Dix questions et au lit."],
        firstNight: "Titi a parié que tu irais au lit sans ta séance. Dix questions, tout doucement, et il a perdu.",
        first: "Je parie que tu ne feras pas dix questions. J'ai déjà commencé à fêter ça.",
        lastMix: "Plus que la séance en vrac, et la banane est à moi. Là, je suis sincère.",
        lastStep: "Il ne te reste que ça : {step}. J'allais justement te le conseiller.",
        any: [
          "Je parie que tu ne feras pas dix questions. J'ai déjà commencé à fêter ça.",
          "Ta série de {n} ? Le calendrier est truqué.",
          "Dix questions ? Je les fais les yeux fermés. Je n'ai pas dit que c'était juste.",
          "Je n'ai jamais perdu un pari. J'en ai prêté quelques-uns.",
          "Ce n'est pas moi qui ai mangé la banane. Ni les trois autres."
        ],
        custom: "Ce parcours, c'était mon idée. Demande à Chouquette. Non, ne lui demande pas.",
        good: ["Juste. Un coup de chance.", "Exact. Je te l'avais soufflé par la pensée.", "Juste. Je le savais aussi. Depuis à peu près maintenant.", "Bon. D'accord. C'est juste.", "Pile ! J'allais le dire."],
        bad: ["Titi dit que la question était louche. On la retente à la fin.", "Raté, mais Titi ne savait pas non plus. On la retente à la fin."],
        dare: ["J'ai mangé les choix. Par accident. Trois fois.", "Sans les choix, personne n'y arrive. Enfin, pas moi.", "Je connais la réponse, mais je préfère te laisser la place."],
        dared: ["Tu as lu dans mes pensées. C'est de la triche, mais c'est juste.", "Sans les choix ? Le stylo était truqué.", "D'accord, j'ai perdu. Mais avec beaucoup d'élégance."]
      }),
      reminders: {
        any: ["J'ai déjà fêté ma victoire d'aujourd'hui. Il te reste dix questions pour tout gâcher.", "J'ai parié que tu m'oublierais aujourd'hui. Ne me donne pas raison, je deviendrais insupportable."],
        away: "Sans toi, je gagne tous mes paris. C'est d'un ennui. Dix questions ?",
        missing: "Il manque un pari gagné à ta série. Moi, ça m'arrange."
      }
    }
  };
})();

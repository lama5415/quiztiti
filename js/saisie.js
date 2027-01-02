/* QuizTiti — comparer une réponse tapée à la bonne réponse (mode « Sans filet »).

   checkTyped(card, guess) renvoie :
     "good"  : c'est ça, ou l'une des variantes de card.accept ;
     "unit"  : le bon nombre, mais sans son unité ;
     "near"  : à une ou deux lettres près ;
     "bad"   : c'est une des mauvaises réponses de la fiche, ou un autre nombre ;
     "maybe" : impossible à dire. L'élève compare lui-même.

   On ne compte jamais comme fausse une réponse qu'on ne sait pas juger : une bonne réponse
   peut se dire de plusieurs façons. */

(function () {
  "use strict";

  // Ce qui peut manquer au début sans rien changer : « Le Nil », « En Afrique », « Environ 3 % ».
  var OPENING = /^(?:(?:le|la|les|un|une|des|du|de la|au|aux|à|en|dans|par|avec|entre|environ) |(?:l|d|de l) ?['’] ?)(?=.)/;
  var SIGNS = { "²": "2", "³": "3", "₂": "2", "₃": "3", "₄": "4", "⁺": "+", "−": "-", "–": "-", "×": "x", "*": "x", "÷": "/", "œ": "oe", "æ": "ae", "đ": "d" };

  // Deux réponses qui veulent dire la même chose donnent le même texte.
  function simplify(text) {
    var s = String(text || "").toLowerCase().replace(/[²³₂₃₄⁺−–×*÷œæđ]/g, function (c) { return SIGNS[c]; })
      .replace(/[\u00a0\u202f]/g, " ").replace(/[«»"“”!?…]/g, " ").replace(/\s+/g, " ").trim();
    for (var before = ""; before !== s;) { before = s; s = s.replace(OPENING, "").trim(); }
    s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (!/\d/.test(s)) return s.replace(/[^a-z+=()]+/g, " ").trim();
    return s.replace(/ ?(?:degres?|deg)\b/g, "°").replace(/ ?(?:pour ?cent|pourcents?)\b/g, "%").replace(/ ?euros?\b/g, "€")
      .replace(/(\d) ?(?:heures?|:) ?(?=\d|$)/g, "$1h")
      .replace(/(\d)\.(?=\d)/g, "$1,").replace(/(\d,\d*?)0+(?!\d)/g, "$1").replace(/,(?!\d)/g, " ")
      .replace(/ (?:et|puis) /g, " ; ").replace(/['’.\s]+/g, "");
  }

  // Le même texte, accents compris : seules les majuscules, les espaces et la ponctuation sont ignorées.
  function exact(text) {
    return String(text || "").normalize("NFC").toLowerCase().replace(/[\s.,!?…]+/g, " ").trim();
  }

  // Un nombre, avec ou sans unité : « 2300w », « x=7 », « 3/4 ». Sinon, null.
  function measure(s) {
    var m = /^(?:[a-z]+(?:\([^)]*\))?=)?(-?\d+(?:,\d+)?)(?:\/(\d+))?([^\d]*)$/.exec(s);
    if (!m || /[=()+]/.test(m[3])) return null;
    return { value: parseFloat(m[1].replace(",", ".")) / (m[2] ? +m[2] : 1), unit: m[3] };
  }

  function shape(s) {
    return s.replace(/\d+(?:,\d+)?/g, "#");
  }

  // Nombre de lettres à ajouter, retirer ou changer pour passer de a à b.
  function distance(a, b) {
    var row = [], i, j;
    for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) {
      var corner = row[0];
      row[0] = i;
      for (j = 1; j <= b.length; j++) {
        var up = row[j];
        row[j] = Math.min(up + 1, row[j - 1] + 1, corner + (a[i - 1] === b[j - 1] ? 0 : 1));
        corner = up;
      }
    }
    return row[b.length];
  }

  // Une fiche se tape si elle a un champ « accept », même vide : la question se comprend sans les choix.
  window.canType = function (card) {
    return Array.isArray(card.accept);
  };

  window.checkTyped = function (card, guess) {
    var answers = [card.answer].concat(card.accept || []);
    // Les accents ne comptent pas, sauf s'ils donnent mot pour mot une mauvaise réponse : en
    // vietnamien, « cà » n'est pas « cá ».
    if ((card.wrong || []).map(exact).indexOf(exact(guess)) !== -1 && answers.map(exact).indexOf(exact(guess)) === -1) return "bad";
    // « a droite » pour « À droite » : sans son accent, ce « a » reste un « à ».
    if (answers.some(function (a) { return /^à /i.test(a); })) guess = guess.replace(/^\s*a /i, "à ");
    var typed = simplify(guess), right = answers.map(simplify);
    if (right.indexOf(typed) !== -1) return "good";
    if ((card.wrong || []).map(simplify).indexOf(typed) !== -1) return "bad";

    var mine = measure(typed), sizes = right.map(measure).filter(Boolean);
    if (mine && sizes.length) {
      var equal = sizes.filter(function (r) { return Math.abs(r.value - mine.value) < 1e-9; });
      var bare = equal.filter(function (r) { return !r.unit; }).length;
      if (equal.length && !mine.unit && !bare) return "unit";
      if (equal.length && bare === equal.length && /^[a-z]+$/.test(mine.unit)) return "good"; // « 27 pays » pour 27
      // Même valeur, autre écriture (0,75 pour 3/4) : la fiche demandait peut-être l'une des deux.
      if (equal.length) return "maybe";
      return !mine.unit || sizes.some(function (r) { return r.unit === mine.unit; }) ? "bad" : "maybe";
    }
    // Même tournure, mais pas les mêmes nombres : « 22 h 15 » pour 22 h 25, « 6x - 5 » pour 6x - 4.
    if (/\d/.test(typed) && right.some(function (r) { return shape(r) === shape(typed); })) return "bad";

    // Les chiffres ne pardonnent pas : 1916 n'est pas « presque » 1918.
    var close = !/\d/.test(typed) && right.some(function (r) {
      return !/\d/.test(r) && r.length > 4 && distance(typed, r) <= (r.length > 9 ? 2 : 1);
    });
    return close ? "near" : "maybe";
  };
})();

/* QuizTiti — les mascottes, dessinées en SVG : Titi le ouistiti et Chouquette
   la chouette. drawMascot("titi" | "chouquette", humeur, chapeau) renvoie le
   dessin complet. Humeurs : happy, proud, sulky, asleep. Chapeaux : voir HATS. */

(function () {
  "use strict";

  // Deux yeux, centrés sur les abscisses données, selon l'humeur.
  function yeux(humeur, gx, dx, y, encre) {
    function trait(d, w) {
      return '<path d="' + d + '" stroke="' + encre + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
    }
    function arc(x, creux, w) {
      return trait("M" + (x - 12) + " " + y + " Q" + x + " " + (y + creux) + " " + (x + 12) + " " + y, w);
    }
    if (humeur === "proud") return arc(gx, -17, 7) + arc(dx, -17, 7);
    if (humeur === "asleep") return arc(gx, 12, 6) + arc(dx, 12, 6);
    if (humeur === "sulky") {
      var demi = function (x) {
        return '<path d="M' + (x - 12) + " " + (y - 2) + ' h24 a12 13 0 0 1 -24 0Z" fill="' + encre + '"/>';
      };
      return demi(gx) + demi(dx) +
        trait("M" + (gx - 15) + " " + (y - 10) + " L" + (gx + 14) + " " + (y - 3), 6) +
        trait("M" + (dx + 15) + " " + (y - 10) + " L" + (dx - 14) + " " + (y - 3), 6);
    }
    var oeil = function (x) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="11" ry="13" fill="' + encre + '"/>' +
        '<circle cx="' + (x + 4) + '" cy="' + (y - 5) + '" r="4" fill="#fff"/>';
    };
    return oeil(gx) + oeil(dx);
  }

  var DESSINS = {
    gavroche:
      '<g transform="rotate(-7 100 50)">' +
      '<path d="M42 60C30 26 66 8 104 9C146 10 172 30 160 60C124 50 78 50 42 60Z" fill="#6d62ff"/>' +
      '<path d="M104 9C92 22 86 36 86 53M104 9C120 22 126 36 126 54" stroke="#4a3fd6" stroke-width="3" fill="none"/>' +
      '<circle cx="104" cy="9" r="6" fill="#4a3fd6"/>' +
      '<path d="M36 62C62 46 138 46 166 62C168 72 136 64 101 64C66 64 36 74 36 62Z" fill="#4a3fd6"/></g>',
    beret:
      '<g transform="rotate(-6 100 50)">' +
      '<path d="M36 58C22 30 74 14 118 17C166 20 188 44 162 60C124 70 70 68 36 58Z" fill="#d2483f"/>' +
      '<path d="M112 18q2-10 10-12" stroke="#a5322b" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<path d="M48 61C80 70 124 70 156 62" stroke="#a5322b" stroke-width="5" stroke-linecap="round" fill="none"/></g>',
    bonnet:
      '<circle cx="100" cy="14" r="12" fill="#ffc93c"/>' +
      '<path d="M50 60C48 30 72 18 100 18C128 18 152 30 150 60Z" fill="#2f9e8f"/>' +
      '<path d="M74 24L66 56M100 20V56M126 24L134 56" stroke="#23796e" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="44" y="50" width="112" height="18" rx="9" fill="#ffc93c"/>',
    hautdeforme:
      '<g transform="rotate(7 100 50)">' +
      '<path d="M66 58L62 6H138L134 58Z" fill="#332b7a"/>' +
      '<path d="M65 42L66 58H134L135 42Z" fill="#ffc93c"/>' +
      '<rect x="40" y="54" width="120" height="12" rx="6" fill="#403799"/></g>',
    couronne:
      '<path d="M50 62L44 20L72 40L100 10L128 40L156 20L150 62Z" fill="#ffc93c" stroke="#c9921a" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="46" r="6" fill="#d2483f"/><circle cx="72" cy="50" r="5" fill="#4a3fd6"/><circle cx="128" cy="50" r="5" fill="#4a3fd6"/>',
    laureat:
      '<path d="M62 44v18C80 74 120 74 138 62v-18Z" fill="#332b7a"/>' +
      '<path d="M100 6L176 34L100 60L24 34Z" fill="#4a3fd6"/>' +
      '<path d="M100 33L160 40V66" stroke="#ffc93c" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="160" cy="70" r="6" fill="#ffc93c"/>'
  };

  // Le ouistiti : touffes blanches aux oreilles, tache claire au front, queue rayée.
  function ouistiti(humeur) {
    var leves = humeur === "proud";
    var touffe = "M62 60L36 46L41 63L19 62L31 79L12 89L30 98L18 114L39 112L36 130L62 120Z";
    // Deux couches : un liseré beige, pour que le blanc se détache aussi sur fond clair.
    function touffes(couleur, trait) {
      return '<g fill="' + couleur + '" stroke="' + couleur + '" stroke-width="' + trait + '" stroke-linejoin="round"><path d="' + touffe + '"/>' +
        '<path d="' + touffe + '" transform="translate(200 0) scale(-1 1)"/></g>';
    }
    var bras = leves
      ? "M70 160C44 160 28 148 22 126M130 160C156 160 172 148 178 126"
      : "M70 152C60 164 58 176 62 188M130 152C140 164 142 176 138 188";
    var mains = leves ? [[21, 122], [179, 122]] : [[63, 190], [137, 190]];
    var bouche = {
      happy: '<path d="M84 121Q100 136 116 121" stroke="#7a3b2a" stroke-width="5" stroke-linecap="round" fill="none"/>',
      proud: '<path d="M82 119H118Q115 141 100 141Q85 141 82 119Z" fill="#7a2f2a"/><path d="M90 134Q100 126 110 134Q106 141 100 141Q94 141 90 134Z" fill="#f08a7c"/>',
      sulky: '<path d="M87 129Q100 119 113 129" stroke="#7a3b2a" stroke-width="5" stroke-linecap="round" fill="none"/>',
      asleep: '<ellipse cx="100" cy="127" rx="6" ry="5" fill="#7a3b2a"/>'
    }[humeur];
    var queue = "M132 196C176 206 200 178 186 152C176 134 154 144 162 160";
    return '<path d="' + queue + '" stroke="#5a4134" stroke-width="15" stroke-linecap="round" fill="none"/>' +
      '<path d="' + queue + '" stroke="#e9dccb" stroke-width="15" stroke-dasharray="7 12" stroke-dashoffset="-14" fill="none"/>' +
      '<path d="M100 130C130 130 142 156 142 176C142 200 122 208 100 208C78 208 58 200 58 176C58 156 70 130 100 130Z" fill="#8f7461"/>' +
      '<path d="M100 146C116 146 124 162 124 178C124 196 114 204 100 204C86 204 76 196 76 178C76 162 84 146 100 146Z" fill="#f6e7d2"/>' +
      '<ellipse cx="80" cy="207" rx="16" ry="8" fill="#5a4134"/><ellipse cx="120" cy="207" rx="16" ry="8" fill="#5a4134"/>' +
      touffes("#c9b9a6", 13) + touffes("#fffaf0", 7) +
      '<path d="' + bras + '" stroke="#755c4b" stroke-width="15" stroke-linecap="round" fill="none"/>' +
      mains.map(function (m) { return '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="10" fill="#f3c79c"/>'; }).join("") +
      '<path d="M100 42C138 42 156 66 156 94C156 126 132 146 100 146C68 146 44 126 44 94C44 66 62 42 100 42Z" fill="#5a4134"/>' +
      '<path d="M100 82C92 70 56 70 56 98C56 112 64 120 70 122C74 136 86 142 100 142C114 142 126 136 130 122C136 120 144 112 144 98C144 70 108 70 100 82Z" fill="#f6cfa6"/>' +
      '<path d="M100 56C110 64 112 74 100 86C88 74 90 64 100 56Z" fill="#fffaf0"/>' +
      '<circle cx="68" cy="116" r="7" fill="#f0a78a"/><circle cx="132" cy="116" r="7" fill="#f0a78a"/>' +
      yeux(humeur, 79, 121, 98, "#1b1640") +
      '<path d="M93 109Q100 105 107 109Q106 116 100 117Q94 116 93 109Z" fill="#8a4a36"/>' + bouche;
  }

  function chouette(humeur) {
    var ailes = humeur === "proud"
      ? '<path d="M38 140C10 128 0 100 6 72C28 82 46 106 48 132Z" fill="#a8682c"/><path d="M162 140C190 128 200 100 194 72C172 82 154 106 152 132Z" fill="#a8682c"/>'
      : '<path d="M32 116C12 142 16 178 46 190C58 166 54 136 32 116Z" fill="#a8682c"/><path d="M168 116C188 142 184 178 154 190C142 166 146 136 168 116Z" fill="#a8682c"/>';
    return '<path d="M82 200v12M74 212h16M118 200v12M110 212h16" stroke="#e8a33a" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<path d="M100 40C152 40 172 88 172 134C172 180 142 204 100 204C58 204 28 180 28 134C28 88 48 40 100 40Z" fill="#cf8d47"/>' +
      '<path d="M100 132C128 132 142 150 142 168C142 190 122 200 100 200C78 200 58 190 58 168C58 150 72 132 100 132Z" fill="#fbe6c6"/>' +
      '<path d="M82 164l5 6l5-6M108 164l5 6l5-6M95 180l5 6l5-6" stroke="#cf8d47" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      ailes +
      '<path d="M100 82C90 60 56 58 46 86C38 112 64 142 100 152C136 142 162 112 154 86C144 58 110 60 100 82Z" fill="#fff6e8" stroke="#a8682c" stroke-width="4"/>' +
      yeux(humeur, 75, 125, 102, "#1b1640") +
      '<path d="M92 113Q100 107 108 113L100 132Z" fill="#e08e74"/>';
  }

  window.drawMascot = function (perso, humeur, chapeau) {
    var h = humeur || "happy";
    return '<svg class="mascot" viewBox="0 0 200 220" aria-hidden="true">' +
      (perso === "chouquette" ? chouette(h) : ouistiti(h)) + (DESSINS[chapeau] || "") + '</svg>';
  };

  // Chapeaux gagnés selon la plus longue série de jours.
  window.HATS = [
    { id: "gavroche", name: "La casquette", days: 0 },
    { id: "beret", name: "Le béret", days: 3 },
    { id: "bonnet", name: "Le bonnet", days: 7 },
    { id: "hautdeforme", name: "Le haut-de-forme", days: 14 },
    { id: "couronne", name: "La couronne", days: 30 },
    { id: "laureat", name: "La toque de lauréat", days: 60 }
  ];
})();

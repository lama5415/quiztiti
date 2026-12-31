/* Jeux de soirée — tout ce qui se lit : catégories, mots, gages et questions du Bluff.
   Pour ajouter du contenu, il suffit d'ajouter une ligne. */

(function () {
  "use strict";

  var C = window.Contenu = {};

  /* ---------------- La Banane chaude ---------------- */

  // « facile » : jouable dès 5 ans. « corse » : s'ajoute quand on joue entre plus grands.
  C.categories = {
    facile: [
      "Un animal", "Un fruit", "Un légume", "Une couleur", "Un prénom de fille", "Un prénom de garçon",
      "Un truc qui colle", "Un truc qui pique", "Un truc qui sent mauvais", "Un truc qui roule", "Un truc qui vole",
      "Un truc tout mou", "Un truc très froid", "Un truc très chaud", "Un truc rond", "Un truc minuscule",
      "Un truc énorme", "Un truc qui fait du bruit", "Un truc qui fait peur", "Un truc jaune", "Un truc rouge", "Un truc vert",
      "Un plat dégoûtant", "Un gâteau ou un dessert", "Un parfum de glace", "Un truc qu'on met sur une pizza", "Un truc qu'on trouve dans un frigo",
      "Un truc qu'on trouve dans une salle de bains", "Un truc qu'on trouve à la plage", "Un truc qu'on trouve dans une école",
      "Un truc qu'on trouve dans la forêt", "Un truc qu'on emporte en vacances", "Un vêtement", "Une partie du corps", "Un métier",
      "Un sport", "Un jeu ou un jouet", "Un personnage de dessin animé", "Un super-héros ou un méchant", "Un cri d'animal (à imiter)",
      "Une grimace (différente à chaque fois)", "Un bruit bizarre (différent à chaque fois)", "Un cadeau qu'on aimerait recevoir",
      "Un truc interdit à table", "Une excuse pour ne pas aller au lit"
    ],
    corse: [
      "Un pays", "Une capitale", "Une ville de France", "Une chanson", "Un film", "Un chanteur ou une chanteuse", "Une marque de voiture",
      "Un instrument de musique", "Un fromage", "Un objet qui n'existait pas il y a cent ans", "Un mot qui finit en « -age »",
      "Un mot qui finit en « -ette »", "Un mot qui rime avec « banane »", "Un mot qui rime avec « chouette »", "Un prénom qui commence par M",
      "Un animal qui commence par C", "Un mot de cuisine", "Une ville du monde", "Un personnage historique", "Un livre ou une BD",
      "Une insulte rigolote du capitaine Haddock (ou presque)", "Une mauvaise excuse pour arriver en retard", "Un très mauvais cadeau de Noël",
      "Une bonne résolution qu'on ne tiendra pas", "Un truc que disent tous les parents", "Un truc que disent tous les enfants",
      "Un truc à ne pas faire en avion", "Un nom idiot pour un chien", "Une phobie", "Un truc qu'on perd tout le temps",
      "Un truc que l'on garde « au cas où »", "Un mot anglais utilisé en français", "Une expression avec un animal",
      "Un titre de film où l'on ajoute « dans la baignoire »"
    ]
  };

  C.gages = [
    "Imite Titi le ouistiti pendant dix secondes.",
    "Traverse la pièce comme un crabe.",
    "Chante « Joyeux anniversaire » avec la voix d'un ogre.",
    "Fais deviner un animal sans faire de bruit.",
    "Parle comme un robot jusqu'à la prochaine explosion.",
    "Tiens sur un pied jusqu'à la prochaine explosion.",
    "Fais un compliment à la personne à ta gauche.",
    "Raconte ta journée en gardant la langue sortie.",
    "Danse pendant quinze secondes. Les autres font la musique.",
    "Fais rire quelqu'un sans le toucher. Tu as trente secondes.",
    "Dis bonsoir à un meuble, très poliment.",
    "Fais ta plus belle grimace et garde-la dix secondes.",
    "Marche comme si le sol était en chewing-gum.",
    "Garde les mains sur la tête jusqu'à la prochaine explosion.",
    "Imite quelqu'un de la pièce. Les autres devinent qui c'est.",
    "Fais une publicité pour l'objet le plus proche de toi.",
    "Miaule à la fin de chaque phrase jusqu'à la prochaine explosion.",
    "Fais la statue pendant que tout le monde essaie de te faire rire.",
    "Présente la météo de demain dans une langue inventée.",
    "Fais le tour de la table en volant comme Chouquette.",
    "Va serrer la main de tout le monde en disant « Enchanté, je suis une banane ».",
    "Compte de dix à zéro en criant de plus en plus fort."
  ];

  /* ---------------- Le Ouistiti infiltré ---------------- */

  // [dessin, mot, catégorie]
  C.mots = [
    ["🍕", "Pizza", "Ça se mange"], ["🍌", "Banane", "Ça se mange"], ["🍦", "Glace", "Ça se mange"], ["🥐", "Croissant", "Ça se mange"],
    ["🧀", "Fromage", "Ça se mange"], ["🍫", "Chocolat", "Ça se mange"], ["🍟", "Frites", "Ça se mange"], ["🥞", "Crêpe", "Ça se mange"],
    ["🍝", "Spaghettis", "Ça se mange"], ["🍿", "Pop-corn", "Ça se mange"], ["🥕", "Carotte", "Ça se mange"], ["🍓", "Fraise", "Ça se mange"],
    ["🥚", "Œuf", "Ça se mange"], ["🍯", "Miel", "Ça se mange"], ["🍔", "Hamburger", "Ça se mange"], ["🎂", "Gâteau d'anniversaire", "Ça se mange"],
    ["🐘", "Éléphant", "Animal"], ["🦒", "Girafe", "Animal"], ["🐧", "Pingouin", "Animal"], ["🐱", "Chat", "Animal"], ["🦈", "Requin", "Animal"],
    ["🐸", "Grenouille", "Animal"], ["🐌", "Escargot", "Animal"], ["🦉", "Chouette", "Animal"], ["🐝", "Abeille", "Animal"], ["🦁", "Lion", "Animal"],
    ["🐍", "Serpent", "Animal"], ["🐢", "Tortue", "Animal"], ["🐙", "Pieuvre", "Animal"], ["🐮", "Vache", "Animal"], ["🦖", "Dinosaure", "Animal"],
    ["🕷️", "Araignée", "Animal"], ["🐴", "Cheval", "Animal"], ["🏖️", "Plage", "Lieu"], ["🏫", "École", "Lieu"], ["🎪", "Cirque", "Lieu"],
    ["🏥", "Hôpital", "Lieu"], ["🏰", "Château", "Lieu"], ["🌋", "Volcan", "Lieu"], ["🏊", "Piscine", "Lieu"], ["🎬", "Cinéma", "Lieu"],
    ["🌲", "Forêt", "Lieu"], ["🏜️", "Désert", "Lieu"], ["🌕", "Lune", "Lieu"], ["🗼", "Tour Eiffel", "Lieu"], ["☂️", "Parapluie", "Objet"],
    ["🪥", "Brosse à dents", "Objet"], ["⏰", "Réveil", "Objet"], ["📱", "Téléphone", "Objet"], ["🎈", "Ballon", "Objet"], ["🔑", "Clé", "Objet"],
    ["🛏️", "Lit", "Objet"], ["🚽", "Toilettes", "Objet"], ["👓", "Lunettes", "Objet"], ["🧦", "Chaussettes", "Objet"], ["📚", "Livre", "Objet"],
    ["🕯️", "Bougie", "Objet"], ["🎁", "Cadeau", "Objet"], ["🪞", "Miroir", "Objet"], ["🚲", "Vélo", "Ça se déplace"], ["✈️", "Avion", "Ça se déplace"],
    ["🚀", "Fusée", "Ça se déplace"], ["🚂", "Train", "Ça se déplace"], ["🚒", "Camion de pompiers", "Ça se déplace"], ["🚜", "Tracteur", "Ça se déplace"],
    ["🚁", "Hélicoptère", "Ça se déplace"], ["⛵", "Bateau", "Ça se déplace"], ["🧙", "Sorcier", "Personnage"], ["🏴‍☠️", "Pirate", "Personnage"],
    ["🎅", "Père Noël", "Personnage"], ["👻", "Fantôme", "Personnage"], ["🤡", "Clown", "Personnage"], ["🧛", "Vampire", "Personnage"],
    ["👸", "Princesse", "Personnage"], ["🤖", "Robot", "Personnage"], ["🧜‍♀️", "Sirène", "Personnage"], ["👨‍🚒", "Pompier", "Métier"],
    ["🧑‍🍳", "Cuisinier", "Métier"], ["🧑‍⚕️", "Médecin", "Métier"], ["🧑‍🏫", "Maîtresse d'école", "Métier"], ["🧑‍🚀", "Astronaute", "Métier"],
    ["⚽", "Football", "Loisir"], ["🎸", "Guitare", "Loisir"], ["⛷️", "Ski", "Loisir"], ["🎣", "Pêche", "Loisir"], ["⛺", "Camping", "Loisir"],
    ["🎃", "Halloween", "Fête"], ["🎄", "Sapin de Noël", "Fête"], ["🎆", "Feu d'artifice", "Fête"], ["💒", "Mariage", "Fête"],
    ["🌈", "Arc-en-ciel", "Nature"], ["⛄", "Bonhomme de neige", "Nature"], ["⚡", "Orage", "Nature"], ["🌻", "Tournesol", "Nature"]
  ];

  /* ---------------- Mime Titi ----------------
     [dessin, mot]. Le dessin sert à ceux qui ne lisent pas encore. Rien ici ne doit laisser
     entendre aux petits que le Père Noël n'existe pas, ni donner une réponse du Bluff. */

  C.mime = [
    { id: "noel", name: "Noël", words: [
      ["🎅", "Père Noël"], ["🧝", "Lutin"], ["🦌", "Renne"], ["🛷", "Traîneau"], ["🎄", "Sapin"], ["🎁", "Ouvrir un cadeau"],
      ["⭐", "Étoile en haut du sapin"], ["🧦", "Chaussette pendue à la cheminée"], ["⛄", "Bonhomme de neige"], ["🔔", "Cloche"], ["🕯️", "Bougie"],
      ["🍪", "Biscuit de Noël"], ["📅", "Calendrier de l'Avent"], ["🦃", "Dinde"], ["🦪", "Huître"], ["🍰", "Bûche de Noël"], ["🌰", "Marrons chauds"],
      ["🍊", "Clémentine"], ["😘", "Bisou de Mamie"], ["🧶", "Pull de Noël moche"], ["🧤", "Moufles"], ["❄️", "Flocon de neige"], ["⛸️", "Patin à glace"],
      ["🎿", "Skier"], ["🔥", "Cheminée"], ["✉️", "Lettre au Père Noël"], ["🎶", "Chorale"], ["👼", "Ange"], ["💡", "Guirlande qui clignote"],
      ["🔴", "Boule de Noël"], ["🎀", "Emballer un cadeau"], ["😴", "Dormir en attendant le Père Noël"], ["🧸", "Ours en peluche"], ["🚂", "Petit train"],
      ["🍬", "Sucre d'orge"], ["🤾", "Bataille de boules de neige"], ["🔋", "Jouet sans piles"], ["🐟", "Saumon fumé"], ["🥜", "Casse-noisette"], ["🥶", "Grelotter"]
    ] },
    { id: "nouvelan", name: "Jour de l'an", words: [
      ["🎆", "Feu d'artifice"], ["🕛", "Minuit"], ["🥂", "Trinquer"], ["🍾", "Bouchon de champagne"], ["🎉", "Confettis"], ["🕺", "Danser le disco"],
      ["😘", "Embrasser tout le monde"], ["⏱️", "Compte à rebours"], ["🥳", "Chapeau de fête"], ["🎺", "Trompette"], ["😴", "S'endormir avant minuit"],
      ["🏃", "Se mettre au sport"], ["🥦", "Promettre de manger des légumes"], ["🧹", "Ranger sa chambre"], ["🎤", "Karaoké"], ["📱", "Envoyer « Bonne année »"],
      ["🤳", "Selfie"], ["👗", "Robe à paillettes"], ["🤵", "Nœud papillon"], ["👠", "Marcher avec des talons"], ["🚕", "Taxi"], ["🧊", "Glaçon"],
      ["🎇", "Cierge magique"], ["🧨", "Pétard"], ["🐶", "Chien qui a peur du bruit"], ["🗼", "Tour Eiffel"], ["🍽️", "Faire la vaisselle"], ["🎈", "Gonfler un ballon"],
      ["🎲", "Jeu de société"], ["😂", "Fou rire"], ["🥱", "Bâiller"], ["🌅", "Lever du soleil"], ["🛌", "Grasse matinée"], ["👑", "Galette des rois"],
      ["🕰️", "Horloge"], ["🧑‍🍳", "Cuisinier débordé"], ["🎩", "Magicien"], ["📸", "Photo de groupe"], ["👟", "Perdre sa chaussure en dansant"], ["🤫", "Voisin qui se plaint du bruit"]
    ] },
    { id: "tartes", name: "Tartes et quiches", words: [
      ["🍎", "Tarte aux pommes"], ["🍓", "Tarte aux fraises"], ["🍋", "Tarte au citron"], ["🍫", "Tarte au chocolat"], ["🍒", "Tarte aux cerises"],
      ["🙃🍎", "Tarte Tatin"], ["🥓", "Quiche lorraine"], ["🧅", "Tarte à l'oignon"], ["🥬", "Quiche aux poireaux"], ["🍅", "Tarte à la tomate"],
      ["🧀", "Tarte au fromage"], ["🐟", "Quiche au saumon"], ["🎃", "Tarte au potiron"], ["🍮", "Flan"], ["🤡🥧", "Tarte à la crème en pleine figure"],
      ["🥚", "Casser un œuf"], ["🥛", "Renverser le lait"], ["🧈", "Beurrer le moule"], ["🌾", "Farine partout"], ["🧂", "Trop de sel"], ["🥄", "Lécher la cuillère"],
      ["🔥", "Quiche brûlée"], ["⏲️", "Minuteur du four"], ["🔪", "Couper des parts égales"], ["👃", "Ça sent bon"], ["🤢", "Quiche ratée"],
      ["🐈", "Chat qui vole la quiche"], ["👵", "Recette de Mamie"], ["🧑‍🍳", "Pâtissier"], ["🍽️", "Se battre pour la dernière part"], ["🥵", "Se brûler la langue"],
      ["🧺", "Pique-nique"], ["🥗", "Salade verte"], ["👐", "Pétrir la pâte"], ["🍴", "Piquer la pâte à la fourchette"], ["🥖", "Rouleau à pâtisserie"],
      ["🥧", "Démouler une tarte"], ["🐝", "Guêpe sur la tarte"], ["😱", "Tarte tombée par terre"], ["😵", "Avoir trop mangé"]
    ] }
  ];

  /* ---------------- Le Bluff de Titi ----------------
     q : la question ; r : la vraie réponse ; ex : un exemple de bluff, montré aux joueurs ;
     faux : les bluffs de Titi, mêlés aux leurs ; info : l'explication.
     mot : ce qui trahit la vraie réponse (sans accents). Un bluff qui le contient est refusé. */

  C.themes = [
    { id: "tout", name: "Mélange" },
    { id: "fete", name: "Nouvel An et fêtes" },
    { id: "animaux", name: "Animaux" },
    { id: "mots", name: "Mots bizarres" },
    { id: "monde", name: "Histoires vraies" }
  ];

  C.bluff = {
    fete: [
      { q: "En Espagne, au Nouvel An, on avale au moment des douze coups de minuit…", r: "Douze grains de raisin", mot: "raisins?", ex: "Un œuf cru", faux: ["Une cuillère d'huile d'olive", "Douze olives noires", "Un churro trempé dans l'eau de mer"], info: "Un grain à chaque coup de cloche, pour avoir douze mois de chance." },
      { q: "Au Danemark, au Nouvel An, on va devant la porte de ses amis pour…", r: "Casser de la vaisselle", mot: "vaisselle|assiettes?", ex: "Chanter à l'envers", faux: ["Déposer une botte de carottes", "Cacher leurs chaussures", "Planter un petit drapeau"], info: "Plus il y a de morceaux devant chez soi au matin, plus on a d'amis." },
      { q: "Au Danemark, quand minuit sonne le 31 décembre, on…", r: "Saute d'une chaise", mot: "chaises?|canape|saut\\w*", ex: "Retourne ses poches", faux: ["Éteint toutes les lumières", "Embrasse le frigo", "Échange ses chaussettes"], info: "On saute dans la nouvelle année, pour de vrai." },
      { q: "En Italie, pour avoir de la chance, on passe la nuit du Nouvel An avec…", r: "Des sous-vêtements rouges", mot: "sous vetements?|culottes?|slips?|calecons?", ex: "Un bonnet de bain", faux: ["Une gousse d'ail dans la poche", "Deux montres au poignet", "Un spaghetti autour du cou"], info: "Le rouge porte bonheur. Il faut parfois que ce soit un cadeau." },
      { q: "En Colombie, pour voyager toute l'année, on fait le tour du quartier à minuit avec…", r: "Une valise vide", mot: "valises?|bagages?", ex: "Un parapluie ouvert", faux: ["Une carte du monde sur la tête", "Les chaussures de son voisin", "Un perroquet"], info: "Certains courent, pour être sûrs de partir loin." },
      { q: "En Équateur, à minuit le 31 décembre, on brûle dans la rue…", r: "De grandes poupées", mot: "poupees?|mannequins?|pantins?", ex: "Des vieux cahiers", faux: ["Des chaussettes trouées", "Des peaux de banane", "Le sapin du maire"], info: "Elles représentent l'année qui s'en va, avec tous ses mauvais souvenirs." },
      { q: "En Grèce, au Nouvel An, on accroche à la porte de la maison…", r: "Un oignon", mot: "oignons?", ex: "Une sardine", faux: ["Une sandale", "Un yaourt", "Une clé en bois"], info: "Il repousse même quand on l'oublie : il porte bonheur." },
      { q: "Aux Philippines, pour attirer l'argent au Nouvel An, on porte…", r: "Des vêtements à pois", mot: "pois|ronds", ex: "Un pantalon à l'envers", faux: ["Des chaussures de deux couleurs", "Un billet collé sur le front", "Un manteau doré"], info: "Les ronds font penser à des pièces de monnaie." },
      { q: "Au Japon, au Nouvel An, la cloche des temples bouddhistes sonne…", r: "108 fois", mot: "108|cent huit", ex: "12 fois", faux: ["365 fois", "7 fois", "1 000 fois"], info: "Une fois pour chacun des 108 désirs qui embêtent les humains, selon la tradition." },
      { q: "Au Japon, beaucoup de familles fêtent Noël en mangeant…", r: "Du poulet frit", mot: "poulets?|kfc", ex: "Des sushis roses", faux: ["Une raclette", "Des nouilles au chocolat", "Une pizza en forme d'étoile"], info: "Tout est parti d'une publicité de KFC, dans les années 1970. Il faut réserver son panier à l'avance." },
      { q: "En Écosse, la première personne qui entre chez vous après minuit doit apporter…", r: "Un morceau de charbon", mot: "charbons?", ex: "Une chaussure", faux: ["Un seau d'eau du lac", "Une plume d'oie", "Une pomme de terre crue"], info: "C'est pour que la maison reste bien chaude toute l'année." },
      { q: "Au Brésil, au Nouvel An, pour avoir de la chance, on saute par-dessus…", r: "Sept vagues", mot: "vagues?|mer", ex: "Un ballon de foot", faux: ["Sa grand-mère", "Trois noix de coco", "Un feu de bananes"], info: "On fait un vœu à chaque vague." },
      { q: "En Allemagne, chaque 31 décembre, la télévision repasse…", r: "Le même sketch en anglais", mot: "sketchs?|sketches", ex: "Un match de 1974", faux: ["Un film de cow-boys muet", "Douze heures de feu de cheminée", "La recette de la choucroute"], info: "« Dinner for One », filmé en 1963, est culte en Allemagne et presque inconnu en Angleterre." },
      { q: "En Estonie, la tradition du Nouvel An est de prendre dans la journée…", r: "Sept repas, ou même douze", mot: "repas", ex: "Trois bains", faux: ["Un bain dans la neige", "Le train sans but", "Douze photos de son chien"], info: "Manger sept, neuf ou douze fois donnerait la force d'autant de personnes." },
      { q: "Aux Pays-Bas, le 1er janvier, des milliers de gens…", r: "Se baignent dans la mer glacée", mot: "baign\\w*|mer|nagent|plongent|eau", ex: "Font du vélo en pyjama", faux: ["Repeignent leur porte en orange", "Dorment dans un moulin", "Mangent une tulipe"], info: "Ils courent tous ensemble vers la mer du Nord, souvent avec un bonnet orange." }
    ],
    animaux: [
      { q: "Les crottes du wombat, un marsupial d'Australie, sont…", r: "En forme de cubes", mot: "cubes?|cubiques?|carree?s?", ex: "Bleues", faux: ["Parfumées à la menthe", "Fluorescentes la nuit", "Plus grosses que sa tête"], info: "Comme elles ne roulent pas, elles restent bien en place pour marquer son territoire." },
      { q: "La nuit, les harengs se parlent entre eux en…", r: "Faisant des pets", mot: "pets?|petant|peter|prouts?", ex: "Clignant des yeux", faux: ["Se frottant le ventre", "Claquant des dents", "Dansant en rond"], info: "Ils lâchent des bulles d'air par derrière. Des chercheurs ont publié la découverte en 2003." },
      { q: "Pour ne pas se perdre quand elles dorment, les loutres de mer…", r: "Se tiennent par la patte", mot: "tiennent|pattes?|mains?", ex: "Ronflent très fort", faux: ["Gardent un œil ouvert", "S'assoient les unes sur les autres", "S'attachent avec leur queue"], info: "Elles flottent sur le dos, et s'enroulent aussi parfois dans des algues." },
      { q: "En Suisse, on n'a pas le droit d'en avoir un seul, il lui faut un copain :", r: "Le cochon d'Inde", mot: "cochons? d inde|cobayes?", ex: "Le hamster", faux: ["Le poisson-clown", "Le mouton nain", "L'escargot"], info: "C'est un animal qui vit en groupe : tout seul, il est malheureux." },
      { q: "En 1932, l'armée australienne a perdu une « guerre » contre…", r: "Des émeus", mot: "emeus?|autruches?|oiseaux", ex: "Des moustiques", faux: ["Des kangourous", "Des lapins", "Des koalas"], info: "Ces grands oiseaux mangeaient les récoltes. Ils couraient trop vite pour les soldats." },
      { q: "Pour goûter leur nourriture, les papillons se servent de…", r: "Leurs pattes", mot: "pattes?|pieds?", ex: "Leur ventre", faux: ["Leurs ailes", "Leurs cils", "Leur dos"], info: "Ils savent si une plante est bonne rien qu'en se posant dessus." },
      { q: "Quand elle a avalé quelque chose de mauvais, la grenouille…", r: "Recrache son estomac", mot: "estomac|ventre", ex: "Saute sur place", faux: ["Devient toute bleue", "Boit la tête à l'envers", "Pleure du lait"], info: "Certaines le sortent par la bouche, le nettoient avec les pattes, puis le ravalent." },
      { q: "Pour séduire sa belle, le manchot papou lui offre…", r: "Un caillou", mot: "cailloux?|pierres?|galets?", ex: "Un flocon de neige", faux: ["Un poisson encore vivant", "Une plume de son ventre", "Un coquillage"], info: "Les cailloux servent à construire le nid. Certains manchots les volent aux voisins." },
      { q: "Le paresseux descend de son arbre environ une fois par semaine pour…", r: "Faire caca", mot: "caca|crottes?|besoins|toilettes?|popo", ex: "Prendre une douche", faux: ["Faire la course", "Changer de lit", "Dire bonjour à sa mère"], info: "Le reste du temps, il se retient. Il peut y perdre un tiers de son poids." },
      { q: "Une chouette tourne la tête presque tout autour, mais ne peut pas bouger…", r: "Ses yeux", mot: "yeux|oeil", ex: "Ses griffes", faux: ["Son bec du haut", "Son aile gauche", "Ses oreilles"], info: "Ils sont coincés dans le crâne. Chouquette préfère dire qu'elle a « le regard fixe »." },
      { q: "Les ouistitis, comme Titi, naissent presque toujours…", r: "Par deux", mot: "deux|jumeaux|jumelles|paires?", ex: "Le mardi", faux: ["La tête en bas", "Pendant la pluie", "Avec la queue verte"], info: "Ce sont des jumeaux. Quelque part, il existe donc un deuxième Titi." },
      { q: "La langue de la girafe est…", r: "Presque noire", mot: "noire?|violette?|bleue?", ex: "Pliée en trois", faux: ["Pleine de poils", "Aussi dure que du bois", "Coupée en deux au bout"], info: "Cette couleur la protège sans doute du soleil. Elle mesure près de cinquante centimètres." },
      { q: "Ce n'est pas un singe, mais ses empreintes digitales ressemblent aux nôtres :", r: "Le koala", mot: "koalas?", ex: "Le hérisson", faux: ["Le raton laveur", "Le lézard", "La taupe"], info: "Même au microscope, il est difficile de les distinguer des empreintes humaines." },
      { q: "Chez l'autruche, l'œil est plus gros que…", r: "Son cerveau", mot: "cerveau|cervelle", ex: "Son genou", faux: ["Son œuf", "Son cœur", "Sa patte"], info: "C'est aussi l'un des plus gros yeux de tous les animaux terrestres." },
      { q: "Une vache est plus détendue quand elle est avec…", r: "Sa meilleure amie", mot: "amie?s?|copine?s?|copains?", ex: "Un chapeau", faux: ["De la musique militaire", "Un cochon", "Une peluche"], info: "Une chercheuse anglaise l'a mesuré : leur cœur bat moins vite." },
      { q: "Le cœur de la crevette se trouve…", r: "Dans sa tête", mot: "tete", ex: "Dans son œil", faux: ["Dans sa queue", "Dans sa troisième patte", "À l'extérieur de son corps"], info: "Sa tête et son thorax ne font qu'un : c'est là que bat son cœur." },
      { q: "Pour marquer son territoire, l'hippopotame…", r: "Projette son caca avec sa queue", mot: "caca|crottes?", ex: "Bâille en chantant", faux: ["Se roule dans les fleurs", "Crache des cailloux", "Fait des trous avec ses dents"], info: "Sa queue tourne comme un ventilateur. Ne restez pas derrière." },
      { q: "Magawa a reçu une médaille d'or pour avoir trouvé une centaine d'explosifs au Cambodge. C'était…", r: "Un rat géant", mot: "rats?", ex: "Un robot", faux: ["Un éléphant", "Un enfant de 9 ans", "Un cochon"], info: "Trop léger pour faire exploser les mines, il les repérait à l'odeur." },
      { q: "À Talkeetna, en Alaska, le maire d'honneur a été pendant près de vingt ans…", r: "Un chat", mot: "chats?|matou", ex: "Un ours empaillé", faux: ["Un bonhomme de neige", "Un saumon", "Un enfant élu à 6 ans"], info: "Il s'appelait Stubbs et recevait les touristes dans un magasin du village." },
      { q: "En 2008, la Norvège a nommé chevalier…", r: "Un manchot", mot: "manchots?|pingouins?", ex: "Un cuisinier", faux: ["Un sapin", "Un phoque de cirque", "Un joueur de triangle"], info: "Sir Nils Olav vit au zoo d'Édimbourg, où il passe en revue les soldats norvégiens." },
      { q: "Dans deux vieilles bibliothèques du Portugal, les livres sont protégés par…", r: "Des chauves-souris", mot: "chauves? souris", ex: "Des araignées", faux: ["Des moines ninjas", "Des feuilles de laurier", "Un vieux chien"], info: "La nuit, elles mangent les insectes qui grignotent les pages. Le soir, on couvre les tables à cause des crottes." },
      { q: "En Afrique du Sud, un vignoble a trouvé qui envoyer contre les escargots :", r: "Une armée de canards", mot: "canards?", ex: "Des grands-pères", faux: ["Des tortues", "Des singes", "Une équipe de rugby"], info: "Plus de mille canards partent au travail chaque matin, en file, à travers les vignes." },
      { q: "Les requins sont apparus sur Terre avant…", r: "Les arbres", mot: "arbres?|forets?", ex: "La Lune", faux: ["Les poissons", "Les montagnes", "La pluie"], info: "Ils nagent depuis plus de 400 millions d'années. Les premiers arbres sont arrivés un peu après." },
      { q: "La longue corne du narval est en fait…", r: "Une dent", mot: "dents?|canine", ex: "Un orteil", faux: ["Un os du crâne", "Un poil géant", "Une nageoire séchée"], info: "Elle pousse à travers sa lèvre et peut dépasser deux mètres." },
      { q: "La pieuvre en a trois :", r: "Des cœurs", mot: "coeurs?", ex: "Des nez", faux: ["Des langues", "Des nombrils", "Des oreilles"], info: "Et son sang est bleu." }
    ],
    mots: [
      { q: "Un philtrum, c'est…", r: "Le creux entre le nez et la bouche", mot: "nez|bouche|levres?", ex: "Un vieux filtre à café", faux: ["Une potion contre le rhume", "Un petit théâtre romain", "Le bouchon d'une gourde"], info: "Regardez votre voisin : il en a un, juste au-dessus de la lèvre." },
      { q: "Le pétrichor, c'est…", r: "L'odeur de la terre après la pluie", mot: "odeurs?|pluie|parfum", ex: "Un cousin du dinosaure", faux: ["Une colle pour les pierres", "Un trésor de pirate", "Un pétard mouillé"], info: "Le mot a été inventé en 1964 par deux chercheurs." },
      { q: "Blatérer, c'est crier comme…", r: "Un chameau", mot: "chameaux?|dromadaires?", ex: "Un arbitre", faux: ["Un canard enrhumé", "Une marmotte", "Un blaireau"], info: "Le dromadaire blatère aussi." },
      { q: "Zinzinuler, c'est chanter comme…", r: "Une mésange", mot: "mesanges?|fauvettes?|oiseaux?", ex: "Un moustique", faux: ["Un zébu", "Quelqu'un sous la douche", "Une cigale"], info: "Ça marche aussi pour la fauvette." },
      { q: "La glabelle, c'est…", r: "L'espace entre les deux sourcils", mot: "sourcils?|front", ex: "Une crêpe ratée", faux: ["Une grenouille des Alpes", "Un petit glaçon", "Une cloche de vache"], info: "Elle se plisse quand on est fâché." },
      { q: "Un borborygme, c'est…", r: "Un gargouillis de ventre", mot: "gargouill\\w*|ventre|estomac", ex: "Un monstre des marais", faux: ["Un poème très court", "Un cactus rond", "Un bateau à fond plat"], info: "On l'entend surtout pendant les silences, juste avant le repas." },
      { q: "La sternutation, c'est le fait…", r: "D'éternuer", mot: "eternu\\w*|atchoum", ex: "De rouler les r", faux: ["De tomber de sa chaise", "De compter les étoiles", "De marcher à reculons"], info: "Le mot vient du latin. À vos souhaits." },
      { q: "La rhinotillexomanie, c'est la manie de…", r: "Mettre ses doigts dans son nez", mot: "nez|narines?|crottes?", ex: "Collectionner les tickets", faux: ["Parler aux rhinocéros", "Tout ranger par couleur", "Lécher les vitres"], info: "Rhino veut dire « nez » en grec. Le rhinocéros, c'est le nez à corne." },
      { q: "Une esperluette, c'est…", r: "Le signe « & »", mot: "signes?|symboles?|caracteres?|lettres?|touches?", ex: "Une danse du Berry", faux: ["Une petite espionne", "Un beignet espagnol", "Un papillon de nuit"], info: "C'est un « et » dont les deux lettres se sont mélangées." },
      { q: "La coulrophobie, c'est la peur…", r: "Des clowns", mot: "clowns?", ex: "Des escaliers", faux: ["De se noyer dans sa soupe", "Des couleuvres", "De la couleur verte"], info: "Le mot est récent, la peur sans doute pas." },
      { q: "L'hippopotomonstrosesquippedaliophobie, c'est la peur…", r: "Des mots trop longs", mot: "mots?", ex: "Des zoos", faux: ["Des hippopotames sous le lit", "Des monstres à six pieds", "Des lundis"], info: "C'est une blague : on a allongé le mot exprès." },
      { q: "Un ferret, c'est…", r: "Le bout dur d'un lacet", mot: "lacets?", ex: "Un clou tordu", faux: ["Un cousin du furet", "Un couteau à huîtres", "Un vieux fer à repasser"], info: "Sans lui, le lacet s'effiloche et ne rentre plus dans les trous." },
      { q: "La lunule, c'est…", r: "Le blanc en bas de l'ongle", mot: "ongles?", ex: "Une petite lune", faux: ["Une lampe de poche", "Une salade d'hiver", "Une sieste de cinq minutes"], info: "Elle se voit surtout sur le pouce." },
      { q: "Un cynorhodon, c'est…", r: "Le fruit de la rose sauvage", mot: "fruits?|roses?|rosiers?|eglantiers?", ex: "Un dinosaure à plumes", faux: ["Un chien à trois têtes", "Un casque de gladiateur", "Un vaccin pour chiens"], info: "On en fait de la confiture… et du poil à gratter." },
      { q: "Une pandiculation, c'est…", r: "S'étirer en bâillant", mot: "baill\\w*|etir\\w*", ex: "Un élevage de pandas", faux: ["Se balancer à une branche", "Une punition du Moyen Âge", "Saluer en se penchant"], info: "Tout le monde en fait le matin, les chats aussi." }
    ],
    monde: [
      { q: "Avant de devenir un jouet, le frisbee était…", r: "Un moule à tarte", mot: "tartes?|moules?", ex: "Une roue de brouette", faux: ["Un chapeau de policier", "Un couvercle de poubelle", "Une assiette pour chien"], info: "Des étudiants américains se lançaient les moules de la pâtisserie Frisbie." },
      { q: "La pâte à modeler Play-Doh servait d'abord à…", r: "Nettoyer le papier peint", mot: "papiers? peints?|murs?|nettoy\\w*", ex: "Boucher les oreilles", faux: ["Réparer les bateaux", "Nourrir les cochons", "Faire des fausses dents"], info: "Elle enlevait la suie du chauffage au charbon. Une maîtresse d'école a eu l'idée de la donner aux enfants." },
      { q: "Le papier bulle a été inventé pour servir de…", r: "Papier peint", mot: "papiers? peints?|murs?", ex: "Matelas pour chat", faux: ["Gilet de sauvetage", "Rideau de douche", "Nappe de pique-nique"], info: "En 1957, personne n'en a voulu sur ses murs." },
      { q: "Vers 1834, aux États-Unis, le ketchup était vendu comme…", r: "Un médicament", mot: "medicaments?|remedes?|sirops?|medecine", ex: "Une peinture", faux: ["Une crème de beauté", "Un cirage pour chaussures", "Une boisson pour chevaux"], info: "Un médecin disait qu'il soignait le mal de ventre. On le vendait même en pilules." },
      { q: "La machine à barbe à papa a été inventée avec l'aide d'…", r: "Un dentiste", mot: "dentistes?", ex: "Un barbier", faux: ["Un éleveur de moutons", "Un prêtre", "Un fabricant de matelas"], info: "William Morrison, en 1897. Ça lui a peut-être amené des clients." },
      { q: "Les premiers passagers d'une montgolfière, en 1783, étaient…", r: "Un mouton, un canard et un coq", mot: "moutons?|canards?|coqs?|animaux", ex: "Deux prisonniers", faux: ["Le roi et son cuisinier", "Trois chats dans un panier", "Un tonneau de vin et une horloge"], info: "Ils ont décollé de Versailles, devant Louis XVI, et sont revenus vivants." },
      { q: "Avant l'invention de la gomme, on effaçait le crayon avec…", r: "De la mie de pain", mot: "pains?|mie", ex: "De la salive", faux: ["Une patte de lapin", "Du fromage frais", "Un oignon coupé"], info: "Le défaut : elle moisissait, et on était tenté de la manger." },
      { q: "À Londres, il y a cent ans, Mary Smith réveillait les gens en envoyant sur leurs fenêtres…", r: "Des pois secs", mot: "pois", ex: "Des boules de neige", faux: ["Des œufs pourris", "Un pigeon dressé", "Des tomates"], info: "Elle soufflait dans une sarbacane. C'était un vrai métier, quand les réveils coûtaient trop cher." },
      { q: "Les Romains de l'Antiquité lavaient leur linge avec…", r: "Du pipi", mot: "pipi|urine|pisse", ex: "Du sable chaud", faux: ["Du jus de citron", "Du lait d'ânesse", "Du vin blanc"], info: "Il contient de l'ammoniac, qui décolle la saleté. On le ramassait dans des pots, dans la rue." },
      { q: "Quand leur chat mourait, certains Égyptiens de l'Antiquité se rasaient…", r: "Les sourcils", mot: "sourcils?", ex: "Les mollets", faux: ["La moitié de la barbe", "Le crâne", "Le dos"], info: "C'est l'historien grec Hérodote qui le raconte." },
      { q: "L'animal national de l'Écosse, c'est…", r: "La licorne", mot: "licornes?", ex: "Le homard", faux: ["Le mouton noir", "Le monstre du Loch Ness", "Le hérisson"], info: "Elle est sur les armoiries du pays depuis des siècles." },
      { q: "Jusqu'en 1920, c'était une épreuve des Jeux olympiques :", r: "Le tir à la corde", mot: "cordes?", ex: "La sieste", faux: ["La course en sac", "Le lancer de marteau-pilon", "Le concours de moustaches"], info: "La Grande-Bretagne a gagné la dernière finale." },
      { q: "De 1912 à 1948, on pouvait aussi gagner une médaille olympique de…", r: "Peinture", mot: "peint\\w*|dessins?|arts?", ex: "Tricot", faux: ["Cuisine", "Politesse", "Barbe à papa"], info: "Il y en avait aussi en musique, en sculpture, en littérature et en architecture." },
      { q: "On raconte qu'en 1807, Napoléon a dû s'enfuir devant…", r: "Des centaines de lapins", mot: "lapins?", ex: "Sa belle-mère", faux: ["Un nid de guêpes", "Un taureau échappé", "Une troupe de théâtre"], info: "On les avait lâchés pour une chasse. Habitués à être nourris, ils ont tous couru vers lui." },
      { q: "En Finlande, il existe un championnat du monde de lancer de…", r: "Téléphone portable", mot: "telephones?|portables?|mobiles?", ex: "Pantoufle", faux: ["Belle-mère", "Saumon congelé", "Boule de bowling"], info: "Il existe depuis 2000. Les meilleurs dépassent cent mètres." },
      { q: "En Angleterre, à Cooper's Hill, des gens dévalent une colline en courant après…", r: "Un fromage", mot: "fromages?|cheddar", ex: "Un cochon", faux: ["Une théière", "Une citrouille", "Un ballon carré"], info: "Le premier arrivé en bas gagne le fromage, qui roule plus vite que tout le monde." },
      { q: "À Ivrée, en Italie, la grande bataille du carnaval se fait à coups de…", r: "Oranges", mot: "oranges?", ex: "Coussins", faux: ["Spaghettis cuits", "Tartes à la crème", "Mozzarella"], info: "Des centaines de tonnes d'oranges volent en trois jours. Aïe." },
      { q: "Le nom « Lego » vient du danois et veut dire…", r: "Joue bien", mot: "jou\\w*|jeux?", ex: "Aïe, mon pied", faux: ["Petite brique", "Grande maison", "Range ta chambre"], info: "De « leg godt ». L'entreprise fabriquait au début des jouets en bois." },
      { q: "À sa création, en 1889, Nintendo fabriquait…", r: "Des cartes à jouer", mot: "cartes?", ex: "Des parapluies", faux: ["Des baguettes de riz", "Des sabres en bois", "Des boîtes à musique"], info: "Des cartes japonaises, les hanafuda, peintes à la main." },
      { q: "Avant ses voitures de sport, Lamborghini fabriquait…", r: "Des tracteurs", mot: "tracteurs?", ex: "Des trottinettes", faux: ["Des machines à café", "Des cercueils", "Des fours à pizza"], info: "On en trouve encore dans les champs aujourd'hui." },
      { q: "La toute première webcam filmait…", r: "Une cafetière", mot: "cafetieres?|cafes?", ex: "Un poisson rouge", faux: ["Une porte de prison", "Un pot de fleurs", "Un hamster dans sa roue"], info: "Des chercheurs de Cambridge voulaient savoir, sans se lever, s'il restait du café." },
      { q: "L'un des tout premiers objets vendus sur eBay, en 1995, était…", r: "Un pointeur laser cassé", mot: "lasers?|pointeurs?", ex: "Une chaussette", faux: ["Une dent de lait", "Un demi-sandwich", "Un grille-pain volé"], info: "L'acheteur a expliqué qu'il collectionnait les pointeurs laser cassés." },
      { q: "Le premier article passé en caisse avec un code-barres, en 1974, était…", r: "Un paquet de chewing-gums", mot: "chewing|gums?", ex: "Un poireau", faux: ["Une boîte de sardines", "Un rouleau de papier toilette", "Un pot de moutarde"], info: "Dans un supermarché de l'Ohio, aux États-Unis." },
      { q: "Dans les profondeurs de Neptune, il pleut sans doute…", r: "Des diamants", mot: "diamants?", ex: "Des grenouilles", faux: ["De l'encre", "Du sel", "Du verre pilé"], info: "La pression y est si forte qu'elle écraserait le carbone en diamants." },
      { q: "D'après des astronautes, l'espace sent…", r: "La viande grillée", mot: "viandes?|grille\\w*|steaks?|barbecue|brule", ex: "La chaussette", faux: ["La lavande", "Le chlore de piscine", "Le vieux livre"], info: "L'odeur reste sur les combinaisons après une sortie. D'autres parlent de métal chaud." },
      { q: "Sur la planète Vénus, une journée dure plus longtemps…", r: "Qu'une année", mot: "annees?|ans?", ex: "Qu'un film indien", faux: ["Que la vie d'un homme", "Que la nuit", "Si l'on marche vers l'est"], info: "Vénus tourne sur elle-même en 243 jours, et autour du Soleil en 225." },
      { q: "À la cour de Louis XIV, seuls certains nobles avaient le droit de porter…", r: "Des talons rouges", mot: "talons?|chaussures?|souliers?", ex: "Une moustache", faux: ["Deux perruques à la fois", "Un mouchoir en or", "Des boutons carrés"], info: "Le roi en portait aussi. C'était le signe qu'on était bien vu." },
      { q: "Le mot « muscle » vient du latin et veut dire…", r: "Petite souris", mot: "souris", ex: "Grosse patate", faux: ["Corde de bateau", "Pain dur", "Fier comme un coq"], info: "Quand on plie le bras, on dirait qu'une souris bouge sous la peau." },
      { q: "Pour un botaniste, la banane est…", r: "Une baie", mot: "baies?", ex: "Un légume raté", faux: ["Une racine", "Une fleur fermée", "Une feuille roulée"], info: "La fraise, elle, n'en est pas une. Titi refuse d'en parler." },
      { q: "Le briquet a été inventé avant…", r: "Les allumettes", mot: "allumettes?", ex: "La bougie", faux: ["La cheminée", "Le savon", "La fourchette"], info: "Le briquet de Döbereiner date de 1823, l'allumette à frotter de 1826." }
    ]
  };
})();

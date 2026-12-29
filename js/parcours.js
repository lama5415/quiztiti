/* QuizTiti — les parcours : quels paquets apprendre, dans quel ordre, et pour quand.
   Chaque chapitre désigne un paquet par son nom dans un fichier du dossier exemples/. */

window.PATHS = {
  brevet: {
    name: "Brevet 2027",
    level: "3e",
    title: "La rue du Brevet",
    summary: "Français, maths, histoire-géo-EMC et sciences, avec un brevet blanc en mars.",
    // Le brevet blanc : une épreuve par matière, dans la semaine du 12 mars.
    exam: {
      name: "Brevet blanc",
      when: "Semaine du 8 au 12 mars",
      start: "2027-03-08",
      end: "2027-03-12"
    },
    goal: {
      name: "Brevet",
      when: "24, 25 et 28 juin 2027",
      start: "2027-06-24",
      end: "2027-06-28"
    },
    subjects: [
      {
        id: "francais", name: "Français", examDay: "2027-03-08",
        chapters: [
          { file: "francais-3e.json", deck: "Français 3e · Grammaire et analyse", name: "Grammaire et analyse" },
          { file: "francais-3e.json", deck: "Français 3e · Conjugaison", name: "Conjugaison" },
          { file: "francais-3e.json", deck: "Français 3e · Orthographe et accords", name: "Orthographe et accords" },
          { file: "francais-3e.json", deck: "Français 3e · Vocabulaire, figures et argumentation", name: "Figures et argumentation" }
        ]
      },
      {
        id: "maths", name: "Maths", examDay: "2027-03-09",
        examNote: "Sans calculatrice, comme la première partie du vrai brevet.",
        chapters: [
          { file: "maths-3e.json", deck: "Maths 3e · Arithmétique et racines", name: "Arithmétique et racines" },
          { file: "maths-3e.json", deck: "Maths 3e · Calcul littéral, équations et fonctions", name: "Équations et fonctions" },
          { file: "maths-3e.json", deck: "Maths 3e · Géométrie : Thalès et trigonométrie", name: "Thalès et trigonométrie" },
          { file: "maths-3e.json", deck: "Maths 3e · Stats, probabilités et évolutions", name: "Stats et probabilités" }
        ]
      },
      {
        id: "histoire", name: "Histoire-géo", examDay: "2027-03-11",
        chapters: [
          { file: "histoire-3e.json", deck: "Histoire 3e · Première Guerre mondiale", name: "Première Guerre mondiale" },
          { file: "geographie-emc-3e.json", deck: "Géographie 3e · Villes, campagnes et espaces productifs", name: "Villes, campagnes, activités" },
          { file: "histoire-3e.json", deck: "Histoire 3e · L'entre-deux-guerres", name: "L'entre-deux-guerres" },
          { file: "geographie-emc-3e.json", deck: "EMC 3e · Faire vivre la démocratie", name: "EMC : faire vivre la démocratie" },
          { file: "histoire-3e.json", deck: "Histoire 3e · Seconde Guerre mondiale", name: "Seconde Guerre mondiale" },
          { file: "geographie-emc-3e.json", deck: "Géographie 3e · Aménager le territoire, la France et l'Europe", name: "La France et l'Europe" },
          { file: "histoire-3e.json", deck: "Histoire 3e · Le monde depuis 1945", name: "Le monde depuis 1945" },
          { file: "histoire-3e.json", deck: "Histoire 3e · La France depuis 1944", name: "La France depuis 1944" }
        ]
      },
      {
        id: "sciences", name: "Sciences", examDay: "2027-03-12",
        chapters: [
          { file: "sciences-3e.json", deck: "SVT 3e · Génétique et évolution", name: "SVT : génétique et évolution" },
          { file: "sciences-3e.json", deck: "Physique-chimie 3e · Matière et transformations", name: "Chimie : matière et réactions" },
          { file: "sciences-3e.json", deck: "Technologie 3e · Systèmes, réseaux et programmation", name: "Technologie" },
          { file: "sciences-3e.json", deck: "SVT 3e · Santé, corps humain et planète", name: "SVT : santé et planète" },
          { file: "sciences-3e.json", deck: "Physique-chimie 3e · Mouvement, énergie et électricité", name: "Physique : énergie, électricité" }
        ]
      }
    ]
  },

  cinquieme: {
    name: "Cap 5e",
    level: "5e",
    title: "L'avenue de la 5e",
    summary: "Français, maths, histoire-géo, sciences et anglais, avec un grand défi par matière.",
    exam: { name: "Grand défi", when: "Quand tu te sens prêt" },
    subjects: [
      {
        id: "francais", name: "Français",
        chapters: [
          { file: "francais-5e.json", deck: "Français 5e · Grammaire", name: "Grammaire" },
          { file: "francais-5e.json", deck: "Français 5e · Conjugaison", name: "Conjugaison" },
          { file: "francais-5e.json", deck: "Français 5e · Orthographe", name: "Orthographe" },
          { file: "francais-5e.json", deck: "Français 5e · Vocabulaire", name: "Vocabulaire" }
        ]
      },
      {
        id: "maths", name: "Maths", examNote: "Sans calculatrice, avec un brouillon.",
        chapters: [
          { file: "maths-5e.json", deck: "Maths 5e · Nombres relatifs et calculs", name: "Nombres relatifs et calculs" },
          { file: "maths-5e.json", deck: "Maths 5e · Proportionnalité et pourcentages", name: "Proportionnalité" },
          { file: "maths-5e.json", deck: "Maths 5e · Géométrie", name: "Géométrie" },
          { file: "maths-5e.json", deck: "Maths 5e · Aires, volumes, stats et probas", name: "Aires, volumes, probas" }
        ]
      },
      {
        id: "histoire", name: "Histoire-géo",
        chapters: [
          { file: "histoire-geo-5e.json", deck: "Histoire 5e · Byzance, Carolingiens et islam", name: "Byzance, Carolingiens, islam" },
          { file: "histoire-geo-5e.json", deck: "Géographie 5e · Population, ressources et environnement", name: "Population et ressources" },
          { file: "histoire-geo-5e.json", deck: "Histoire 5e · L'Occident féodal", name: "L'Occident féodal" },
          { file: "histoire-geo-5e.json", deck: "Histoire 5e · Renaissance et rois de France", name: "Renaissance et rois de France" }
        ]
      },
      {
        id: "sciences", name: "Sciences",
        chapters: [
          { file: "sciences-5e.json", deck: "SVT 5e · La Terre, le vivant et le corps humain", name: "SVT : Terre et corps humain" },
          { file: "sciences-5e.json", deck: "Physique-chimie 5e · Matière, mélanges et circuits", name: "Physique-chimie" }
        ]
      },
      {
        id: "anglais", name: "Anglais",
        chapters: [
          { file: "anglais-heure.json", deck: "Anglais · Dire l'heure", name: "Dire l'heure" },
          { file: "anglais-verbes-irreguliers.json", deck: "Anglais · Verbes irréguliers — Les essentiels", name: "Verbes irréguliers essentiels" }
        ]
      }
    ]
  }
};

/* QuizTiti — les parcours : quels paquets apprendre, dans quel ordre, et pour quand.
   Chaque chapitre désigne un paquet par son nom dans un fichier du dossier exemples/.
   school : parcours scolaire. Tant qu'un profil en suit un, lui seul valide la journée.
   of : la fin du nom du parcours quand le thème en donne le début (voir themes.js).
   ordered : les chapitres s'ouvrent un par un, dans l'ordre ; sinon, on suit la tournée.
   adult : réservé aux adultes, on le demande avant de l'ajouter.
   mission : parent (conseils au parent) pour un enfant, notes (les réponses) sinon.
   tips : le bouton qui montre les notes, si « Voir les réponses » ne convient pas.
   intro : comment l'élève se présente à une IA (voir aiPrompt dans app.js). */

window.PATHS = {
  sixieme: {
    name: "Cap 6e",
    school: true,
    intro: "Je suis en 6e.",
    title: "Le chemin de la 6e",
    of: "de la 6e",
    summary: "Français, maths, histoire-géo, sciences et anglais, avec un grand défi par matière.",
    exam: { name: "Grand défi", when: "Quand tu te sens prêt" },
    subjects: [
      {
        id: "francais", name: "Français",
        chapters: [
          { file: "francais-6e.json", deck: "Français 6e · Grammaire", name: "Grammaire" },
          { file: "francais-6e.json", deck: "Français 6e · Conjugaison", name: "Conjugaison" },
          { file: "francais-6e.json", deck: "Français 6e · Orthographe", name: "Orthographe" },
          { file: "francais-6e.json", deck: "Français 6e · Vocabulaire", name: "Vocabulaire" }
        ]
      },
      {
        id: "maths", name: "Maths", examNote: "Sans calculatrice, avec un brouillon.",
        chapters: [
          { file: "maths-6e.json", deck: "Maths 6e · Nombres et calculs", name: "Nombres et calculs" },
          { file: "maths-6e.json", deck: "Maths 6e · Fractions et proportionnalité", name: "Fractions et proportionnalité" },
          { file: "maths-6e.json", deck: "Maths 6e · Géométrie", name: "Géométrie" },
          { file: "maths-6e.json", deck: "Maths 6e · Grandeurs et mesures", name: "Grandeurs et mesures" },
          { file: "maths-6e.json", deck: "Maths 6e · Probabilités et problèmes", name: "Probabilités et problèmes" }
        ]
      },
      {
        id: "histoire", name: "Histoire-géo",
        chapters: [
          { file: "histoire-geo-6e.json", deck: "Histoire 6e · Préhistoire et premières écritures", name: "Préhistoire et écritures" },
          { file: "histoire-geo-6e.json", deck: "Géographie 6e · Métropoles et monde habité", name: "Métropoles et monde habité" },
          { file: "histoire-geo-6e.json", deck: "Histoire 6e · Les Grecs, les Romains et les Hébreux", name: "Grecs, Romains et Hébreux" },
          { file: "histoire-geo-6e.json", deck: "Géographie 6e · Littoraux et espaces peu peuplés", name: "Littoraux et grands espaces" },
          { file: "histoire-geo-6e.json", deck: "Histoire 6e · L'Empire romain et ses voisins", name: "L'Empire romain" }
        ]
      },
      {
        id: "sciences", name: "Sciences",
        chapters: [
          { file: "sciences-6e.json", deck: "Sciences 6e · Le monde vivant", name: "Le monde vivant" },
          { file: "sciences-6e.json", deck: "Sciences 6e · Matière, mouvement et énergie", name: "Matière, mouvement, énergie" },
          { file: "sciences-6e.json", deck: "Sciences 6e · La Terre dans l'espace", name: "La Terre, planète vivante" }
        ]
      },
      {
        id: "anglais", name: "Anglais",
        chapters: [
          { file: "anglais-6e.json", deck: "Anglais 6e · Premières phrases", name: "Premières phrases" },
          { file: "anglais-heure.json", deck: "Anglais · Dire l'heure", name: "Dire l'heure" }
        ]
      }
    ]
  },

  cinquieme: {
    name: "Cap 5e",
    school: true,
    intro: "Je suis en 5e.",
    title: "L'avenue de la 5e",
    of: "de la 5e",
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
          { file: "maths-5e.json", deck: "Maths 5e · Calcul littéral et équations", name: "Calcul littéral et équations" },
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
  },

  quatrieme: {
    name: "Cap 4e",
    school: true,
    intro: "Je suis en 4e.",
    title: "Le quai de la 4e",
    of: "de la 4e",
    summary: "Français, maths, histoire-géo, sciences et anglais, avec un grand défi par matière.",
    exam: { name: "Grand défi", when: "Quand tu te sens prêt" },
    subjects: [
      {
        id: "francais", name: "Français",
        chapters: [
          { file: "francais-4e.json", deck: "Français 4e · Grammaire", name: "Grammaire" },
          { file: "francais-4e.json", deck: "Français 4e · Conjugaison", name: "Conjugaison" },
          { file: "francais-4e.json", deck: "Français 4e · Orthographe et accords", name: "Orthographe et accords" },
          { file: "francais-4e.json", deck: "Français 4e · Vocabulaire et figures de style", name: "Figures de style" }
        ]
      },
      {
        id: "maths", name: "Maths", examNote: "Sans calculatrice, avec un brouillon.",
        chapters: [
          { file: "maths-4e.json", deck: "Maths 4e · Relatifs et puissances", name: "Relatifs et puissances" },
          { file: "maths-4e.json", deck: "Maths 4e · Calcul littéral et équations", name: "Calcul littéral et équations" },
          { file: "maths-4e.json", deck: "Maths 4e · Géométrie : Pythagore et transformations", name: "Pythagore et géométrie" },
          { file: "maths-4e.json", deck: "Maths 4e · Proportionnalité, stats et probabilités", name: "Proportions, stats et probas" }
        ]
      },
      {
        id: "histoire", name: "Histoire-géo",
        chapters: [
          { file: "histoire-geo-4e.json", deck: "Histoire 4e · Commerce, traites et Lumières", name: "Traites et Lumières" },
          { file: "histoire-geo-4e.json", deck: "Géographie 4e · Villes et mobilités", name: "Villes et mobilités" },
          { file: "histoire-geo-4e.json", deck: "Histoire 4e · La Révolution et l'Empire", name: "Révolution et Empire" },
          { file: "histoire-geo-4e.json", deck: "Géographie 4e · La mondialisation", name: "La mondialisation" },
          { file: "histoire-geo-4e.json", deck: "Histoire 4e · Industrie et colonies au XIXe siècle", name: "Industrie et colonies" },
          { file: "histoire-geo-4e.json", deck: "Histoire 4e · La France de 1815 à 1914", name: "La France de 1815 à 1914" }
        ]
      },
      {
        id: "sciences", name: "Sciences",
        chapters: [
          { file: "sciences-4e.json", deck: "SVT 4e · La Terre bouge et se réchauffe", name: "SVT : Terre et climat" },
          { file: "sciences-4e.json", deck: "Physique-chimie 4e · Atomes, molécules et réactions", name: "Chimie : atomes et réactions" },
          { file: "sciences-4e.json", deck: "SVT 4e · Reproduction, nerfs et santé", name: "SVT : corps humain et santé" },
          { file: "sciences-4e.json", deck: "Physique-chimie 4e · Électricité, lumière et son", name: "Physique : électricité, son" }
        ]
      },
      {
        id: "anglais", name: "Anglais",
        chapters: [
          { file: "anglais-4e.json", deck: "Anglais 4e · Les temps et la grammaire", name: "Temps et grammaire" },
          { file: "anglais-verbes-irreguliers.json", deck: "Anglais · Verbes irréguliers — Courants", name: "Verbes irréguliers courants" }
        ]
      }
    ]
  },

  brevet: {
    name: "Brevet 2027",
    school: true,
    intro: "Je suis en 3e et je prépare le brevet.",
    title: "La rue du Brevet",
    of: "du Brevet",
    summary: "Le parcours de 3e : français, maths, histoire-géo-EMC et sciences, avec un brevet blanc en mars.",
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

  informatique: {
    name: "Informatique",
    ordered: true,
    intro: "Je suis au collège et j'apprends l'informatique avec Linux.",
    title: "Le passage des Machines",
    of: "des Machines",
    summary: "L'ordinateur, le terminal Linux et les réseaux, avec une mission pratique par étape.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    next: "la sécurité, programmer en Python, puis Git",
    subjects: [
      {
        id: "ordinateur", name: "L'ordinateur",
        chapters: [
          { file: "informatique.json", deck: "Informatique · Dans la machine", name: "Dans la machine" },
          { file: "informatique.json", deck: "Informatique · Bits, octets et fichiers", name: "Bits, octets et fichiers" },
          { file: "informatique.json", deck: "Informatique · Système et programmes", name: "Système et programmes" }
        ],
        mission: {
          name: "Enquête dans la machine",
          time: "20 minutes",
          need: "Un ordinateur sous Linux et le Raspberry Pi",
          goal: "Découvrir ce que contiennent les deux ordinateurs, puis les comparer.",
          steps: [
            { text: "Avant d'allumer, fais le tour des appareils branchés. Pour chacun, dis s'il fait entrer des données, s'il en fait sortir, ou les deux." },
            { text: "Prends une feuille et trace un tableau à deux colonnes : le PC, le Raspberry Pi. Une ligne pour le processeur, une pour la mémoire vive, une pour le disque, une pour le système." },
            { text: "Sur le PC, ouvre un terminal et demande quel est le processeur. Cherche la ligne « Nom de modèle » (ou « Model name »).", code: "lscpu" },
            { text: "Demande la mémoire vive. Le nombre qui t'intéresse est le premier de la ligne Mem.", code: "free -h" },
            { text: "Demande la liste des disques et leur taille. Sur le Raspberry Pi, la carte microSD s'appelle mmcblk0.", code: "lsblk" },
            { text: "Demande le nom du système.", code: "cat /etc/os-release" },
            { text: "Refais les quatre commandes sur le Raspberry Pi et finis le tableau. Qui a le plus de mémoire ? Qui a le plus de place ?" },
            { text: "Éteins le Raspberry Pi proprement, attends que son voyant vert ne clignote plus, puis débranche-le.", code: "sudo poweroff" },
            { text: "Prends la carte en main et retrouve le processeur, la carte microSD, les ports USB et la prise réseau." }
          ],
          parent: [
            "Laisse le clavier à ton enfant, même si c'est lent. Tu peux lire la commande à voix haute, mais pas la taper.",
            "Question à poser avant d'éteindre : « Si on coupait le courant maintenant, qu'est-ce qui serait perdu ? » Réponse : ce qui est en mémoire vive et n'a pas été enregistré.",
            "Il est normal que free affiche un peu moins que la mémoire annoncée : le système en réserve une partie.",
            "Le Raspberry Pi s'éteint avec la commande, jamais en tirant la prise : sa carte microSD peut s'abîmer."
          ]
        }
      },
      {
        id: "terminal", name: "Le terminal",
        chapters: [
          { file: "linux-debutant.json", deck: "Linux — Débutant", name: "Premières commandes" },
          { file: "informatique.json", deck: "Informatique · Chemins et dossiers", name: "Chemins et dossiers" },
          { file: "informatique.json", deck: "Informatique · Chercher, enchaîner, autoriser", name: "Chercher, enchaîner, autoriser" }
        ],
        mission: {
          name: "Ranger sans la souris",
          time: "30 minutes",
          need: "Un terminal, sur le PC ou le Raspberry Pi",
          goal: "Trier un dossier en désordre et lancer ton premier script, sans toucher la souris.",
          steps: [
            { text: "Crée un terrain d'entraînement dans ta maison, et entre dedans.", code: "mkdir -p ~/mission/vrac\ncd ~/mission/vrac" },
            { text: "Remplis-le de fichiers vides.", code: "touch chat.jpg chien.jpg devoir.txt liste.txt jeu.py .secret" },
            { text: "Regarde ce qu'il contient, de deux façons. Quel fichier n'apparaît qu'avec la deuxième ?", code: "ls\nls -a" },
            { text: "Crée trois dossiers à côté de vrac. Rappel : les deux points désignent le dossier parent.", code: "mkdir ../images ../textes ../code" },
            { text: "Range les images. L'étoile veut dire « n'importe quoi » : *.jpg désigne tous les fichiers qui finissent par .jpg.", code: "mv *.jpg ../images" },
            { text: "À toi, sans aide : range les deux fichiers .txt dans textes, et jeu.py dans code." },
            { text: "Remonte d'un étage et vérifie tout le rangement d'un coup.", code: "cd ..\nls -R" },
            { text: "Écris un petit script, puis essaie de le lancer. Il va refuser : c'est normal. Pourquoi ?", code: "echo 'echo \"Bravo, mission réussie\"' > bravo.sh\n./bravo.sh" },
            { text: "Donne-lui le droit qui manque, et recommence.", code: "chmod +x bravo.sh\n./bravo.sh" },
            { text: "Pour finir, efface le terrain d'entraînement. Avant de valider la dernière ligne, lis-la à voix haute à ton parent.", code: "cd ~\nls mission\nrm -r mission" }
          ],
          parent: [
            "Réponses de l'étape sans aide : mv *.txt ../textes, puis mv jeu.py ../code. Le fichier caché .secret reste dans vrac, c'est voulu.",
            "Le script refuse de se lancer avec « Permission non accordée » : il lui manque le droit d'exécution, le x.",
            "rm -r efface sans corbeille. C'est le bon moment pour prendre l'habitude de relire avant d'appuyer sur Entrée.",
            "Pour aller plus loin : installer cowsay avec sudo apt install cowsay, et le faire parler dans le script."
          ]
        }
      },
      {
        id: "reseaux", name: "Les réseaux",
        chapters: [
          { file: "informatique.json", deck: "Informatique · Le réseau de la maison", name: "Le réseau de la maison" },
          { file: "informatique.json", deck: "Informatique · Internet", name: "Internet" },
          { file: "informatique.json", deck: "Informatique · Le Web", name: "Le Web" }
        ],
        mission: {
          name: "Le plan du réseau, et ton premier serveur",
          time: "45 minutes, en deux fois si tu veux",
          need: "Le PC, le Raspberry Pi, un téléphone, et une grande feuille",
          goal: "Dessiner le réseau de la maison, puis ouvrir sur un téléphone une page servie par le Raspberry Pi.",
          steps: [
            { text: "Dessine la box au milieu de la feuille, puis tous les appareils qui s'y connectent. Trait plein pour un câble, pointillés pour le Wi-Fi." },
            { text: "Trouve l'adresse du PC et note-la sur le plan. Fais pareil sur le Raspberry Pi. Garde la première, celle avec quatre nombres.", code: "hostname -I" },
            { text: "Trouve l'adresse de la box : c'est celle qui suit « default via ».", code: "ip route" },
            { text: "Envoie quatre ping à la box, en mettant l'adresse que tu viens de trouver, puis à un site lointain. Compare les temps.", code: "ping -c 4 192.168.1.1\nping -c 4 fr.wikipedia.org" },
            { text: "Deuxième partie. Sur le Raspberry Pi, crée le dossier de ton site.", code: "mkdir ~/monsite\ncd ~/monsite" },
            { text: "Écris ta page. Dans l'éditeur, tape <h1>Bienvenue chez moi</h1>, puis Ctrl+O et Entrée pour enregistrer, et Ctrl+X pour sortir.", code: "nano index.html" },
            { text: "Lance le serveur. Le terminal reste occupé : il attend des visiteurs.", code: "python3 -m http.server 8000" },
            { text: "Sur un téléphone relié au même Wi-Fi, ouvre le navigateur et tape l'adresse du Raspberry Pi, avec le port. Par exemple :", code: "http://192.168.1.30:8000" },
            { text: "Regarde le terminal pendant que quelqu'un recharge la page : chaque visite écrit une ligne, avec le code 200. Demande maintenant une page qui n'existe pas, comme /banane.html. Quel code apparaît ?" },
            { text: "Arrête le serveur avec Ctrl+C, et recharge la page sur le téléphone. Que se passe-t-il, et pourquoi ?" }
          ],
          parent: [
            "Pour repérer tous les appareils, la page de réglages de la box donne souvent la liste des appareils connectés.",
            "Le téléphone doit être sur le Wi-Fi de la maison : pas en 4G, ni sur le Wi-Fi « invité », qui isole les appareils.",
            "La page n'existe pas : le terminal affiche 404. Serveur arrêté : le téléphone ne trouve plus personne au port 8000, et ce n'est pas une 404.",
            "Lance bien le serveur depuis le dossier monsite : il montre à toute la maison ce que contient le dossier d'où il part.",
            "La page n'est visible que chez toi, car la box bloque ce qui vient d'Internet. N'ouvre pas de port dans la box pour cet essai."
          ]
        }
      }
    ]
  },
  philo: {
    name: "La philosophie",
    ordered: true,
    intro: "Je débute en philosophie et je découvre son histoire pas à pas.",
    title: "L'allée des Philosophes",
    of: "des Philosophes",
    summary: "Des lettres anonymes, de grandes questions et 2 600 ans d'idées, des premiers Grecs à nos jours. Et un mystère : qui écrit ? À partir de 13 ans.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    tips: "Voir des pistes",
    subjects: [
      {
        id: "etonnement", name: "S'étonner",
        chapters: [
          { file: "philo.json", deck: "Philo · Les grandes questions", name: "Les grandes questions" },
          { file: "philo.json", deck: "Philo · Les premiers philosophes", name: "Les premiers philosophes" }
        ],
        mission: {
          name: "Le carnet d'étonnement",
          time: "une journée, dix minutes en tout",
          need: "Un carnet ou une feuille, et un crayon",
          goal: "Retrouver le regard neuf : voir ce que tout le monde a cessé de remarquer.",
          steps: [
            { text: "Choisis une journée ordinaire, et garde le carnet sur toi." },
            { text: "Note cinq choses que tout le monde trouve normales. Par exemple : on se serre la main, on a peur du noir, un bout de papier vaut dix euros." },
            { text: "Le soir, choisis la plus étrange des cinq, et écris dessous : « Pourquoi ? »" },
            { text: "Réponds en une phrase. Puis redemande « pourquoi ? » à ta réponse. Fais-le cinq fois de suite." },
            { text: "Entoure l'endroit où tu n'as plus su répondre." },
            { text: "Transforme cet endroit en une seule question, la plus courte possible. Garde-la : elle te servira à la fin du chemin." }
          ],
          notes: [
            "Si tu bloques dès le deuxième « pourquoi ? », c'est bon signe : tu as trouvé une vraie question.",
            "Le billet de dix euros, par exemple. Il vaut dix euros parce que tout le monde y croit. Et pourquoi y croit-on ? Parce que les autres y croient. Étrange, non ?",
            "Une question philosophique ne se règle pas en cherchant sur Internet. Si la tienne a une réponse toute faite, creuse encore d'un cran.",
            "Les questions courtes sont les meilleures. « Qu'est-ce qui est normal ? » vaut mieux qu'une phrase de trois lignes."
          ]
        }
      },
      {
        id: "athenes", name: "Athènes",
        chapters: [
          { file: "philo.json", deck: "Philo · Socrate", name: "Socrate" },
          { file: "philo.json", deck: "Philo · Platon", name: "Platon" },
          { file: "philo.json", deck: "Philo · Aristote", name: "Aristote" }
        ],
        mission: {
          name: "Dans la peau de Socrate",
          time: "une demi-heure",
          need: "Une personne volontaire et de bonne humeur",
          goal: "Chercher une définition à deux, seulement avec des questions.",
          steps: [
            { text: "Choisis un mot que tout le monde emploie : le courage, l'amitié, la justice ou le bonheur." },
            { text: "Demande à l'autre : « Pour toi, qu'est-ce que c'est ? » Écoute jusqu'au bout." },
            { text: "Cherche un contre-exemple, et pose-le comme une question. « Et quelqu'un qui… c'est du courage aussi ? »" },
            { text: "Laisse l'autre corriger sa définition. Recommence trois ou quatre fois." },
            { text: "Interdiction de donner ton avis. Si on te le demande, réponds : « Je ne sais pas, je cherche avec toi. »" },
            { text: "Échangez les rôles, avec un autre mot." },
            { text: "Pour finir, écrivez ensemble la meilleure définition trouvée, et ce qui cloche encore." }
          ],
          notes: [
            "Pour le courage : « ne pas avoir peur ». Et celui qui a très peur, mais qui y va quand même ?",
            "Pour l'amitié : « quelqu'un sur qui on peut compter ». Et ton dentiste ?",
            "Pour la justice : « donner la même chose à tous ». La même paire de chaussures à tout le monde ?",
            "Si l'autre s'agace, arrête-toi en riant. Socrate, lui, n'a pas su s'arrêter.",
            "Finir sans réponse est normal. Beaucoup de dialogues de Platon se terminent ainsi."
          ]
        }
      },
      {
        id: "vivre", name: "L'art de vivre",
        chapters: [
          { file: "philo.json", deck: "Philo · Diogène et Épicure", name: "Diogène et Épicure" },
          { file: "philo.json", deck: "Philo · Stoïciens et sceptiques", name: "Stoïciens et sceptiques" },
          { file: "philo.json", deck: "Philo · Les sages d'Asie", name: "Les sages d'Asie" }
        ],
        mission: {
          name: "Une journée de stoïcien",
          time: "une journée, quinze minutes en tout",
          need: "Une feuille, un crayon, et une journée ni trop facile ni trop dure",
          goal: "Essayer une philosophie pour de vrai, au lieu de seulement la lire.",
          steps: [
            { text: "Le matin, note deux choses qui pourraient mal se passer aujourd'hui." },
            { text: "Trace deux colonnes : « dépend de moi » et « ne dépend pas de moi ». Range dedans tout ce qui concerne ces deux choses." },
            { text: "Dans la journée, quand quelque chose t'énerve, demande-toi : « Quelle colonne ? » Puis agis, ou laisse filer." },
            { text: "À un repas, fais comme Épicure : mange lentement un aliment tout simple, sans écran. Qu'est-ce qui te suffit ?" },
            { text: "Assieds-toi cinq minutes en silence, et regarde tes pensées passer." },
            { text: "Le soir, réponds à trois questions : qu'ai-je bien fait ? qu'ai-je mal fait ? que ferai-je autrement demain ?" }
          ],
          notes: [
            "Un examen : tes révisions dépendent de toi, le sujet non. Un ami fâché : tes excuses dépendent de toi, son pardon non.",
            "Beaucoup de choses vont un peu dans les deux colonnes. Coupe-les en morceaux jusqu'à ce que ça se range.",
            "Sénèque faisait cet examen chaque soir, et disait qu'il en dormait mieux. Le but n'est pas de te gronder.",
            "Si tu as râlé toute la journée, tu as quand même réussi : tu l'as remarqué."
          ]
        }
      },
      {
        id: "douter", name: "Croire et douter",
        chapters: [
          { file: "philo.json", deck: "Philo · Le Moyen Âge", name: "Le Moyen Âge" },
          { file: "philo.json", deck: "Philo · La Renaissance", name: "La Renaissance" },
          { file: "philo.json", deck: "Philo · Descartes", name: "Descartes" }
        ],
        mission: {
          name: "Le grand ménage",
          time: "une demi-heure",
          need: "Dix petits papiers et un crayon",
          goal: "Refaire l'expérience de Descartes, et trouver ce qui tient debout.",
          steps: [
            { text: "Écris une certitude par papier. Mélange : un souvenir, un fait appris à l'école, quelque chose que tu vois, un calcul, une chose que tu sais sur quelqu'un." },
            { text: "Pour chaque papier, demande-toi : d'où je le tiens ? De mes yeux, de ma mémoire, de quelqu'un d'autre, d'un raisonnement ?" },
            { text: "Premier tour : retire tout ce que tu crois seulement parce qu'on te l'a dit." },
            { text: "Deuxième tour : retire tout ce qui pourrait être un rêve ou un mauvais souvenir." },
            { text: "Troisième tour : le malin génie arrive. Que reste-t-il ?" },
            { text: "Reprends les papiers retirés, et classe-les : « presque sûr », « probable », « à vérifier »." }
          ],
          notes: [
            "Au premier tour, presque tout s'en va : ta date de naissance, la forme de la Terre, la capitale de l'Australie. On te les a dites.",
            "Au deuxième tour, il ne reste guère que les calculs.",
            "Au troisième, une seule chose résiste : quelqu'un est en train de douter. C'est toi.",
            "Le dernier classement est le plus utile. On ne peut pas vivre en doutant de tout, mais on peut savoir de quoi on est plus ou moins sûr.",
            "Croire quelqu'un n'est pas une faute. On a de bonnes raisons de faire confiance, à condition de savoir à qui, et pourquoi."
          ]
        }
      },
      {
        id: "raison", name: "Le règne de la raison",
        chapters: [
          { file: "philo.json", deck: "Philo · Spinoza, Pascal et Leibniz", name: "Spinoza, Pascal et Leibniz" },
          { file: "philo.json", deck: "Philo · Locke, Berkeley et Hume", name: "Locke, Berkeley et Hume" },
          { file: "philo.json", deck: "Philo · Les Lumières", name: "Les Lumières" },
          { file: "philo.json", deck: "Philo · Kant", name: "Kant" }
        ],
        mission: {
          name: "Le tribunal de Kant",
          time: "trois quarts d'heure",
          need: "Deux ou trois personnes, ou deux chaises et toi tout seul",
          goal: "Juger les mêmes affaires avec deux morales, et voir où elles se séparent.",
          steps: [
            { text: "Désignez Kant, qui juge la règle, et Bentham, qui juge le résultat. Bentham est un Anglais que tu retrouveras plus loin : il veut le plus de bonheur possible, pour le plus de monde possible." },
            { text: "Affaire numéro un : tu trouves un billet de 50 euros dans une rue vide." },
            { text: "Affaire numéro deux : ton ami te demande si sa coupe de cheveux est réussie. Elle est ratée." },
            { text: "Affaire numéro trois : un médecin peut taire une mauvaise nouvelle à un malade qui n'a rien demandé." },
            { text: "Pour chaque affaire, Kant demande : « Et si tout le monde faisait pareil ? » Bentham demande : « Qui sera plus heureux, et de combien ? »" },
            { text: "Échangez les rôles, et rejugez une affaire." },
            { text: "Décidez ensemble : dans laquelle des trois Kant t'a-t-il convaincu ? Et Bentham ?" }
          ],
          notes: [
            "Le billet : pour Kant, si chacun gardait ce qu'il trouve, la propriété ne voudrait plus rien dire. Bentham compare ta joie et la peine de celui qui l'a perdu.",
            "La coupe : Kant interdit le mensonge, mais pas la délicatesse. « Je préférais avant » est vrai. Bentham pourrait accepter un petit mensonge.",
            "Le malade : Kant dirait qu'une personne a le droit de savoir ce qui la concerne. Bentham pèserait la douleur et l'utilité.",
            "Si tu changes de juge selon l'affaire, c'est normal. Presque tout le monde le fait. La question intéressante est : pourquoi là, et pas ailleurs ?"
          ]
        }
      },
      {
        id: "soupcon", name: "Le grand soupçon",
        chapters: [
          { file: "philo.json", deck: "Philo · Hegel et Marx", name: "Hegel et Marx" },
          { file: "philo.json", deck: "Philo · Schopenhauer, Kierkegaard et Nietzsche", name: "Schopenhauer, Kierkegaard et Nietzsche" },
          { file: "philo.json", deck: "Philo · Darwin et Freud", name: "Darwin et Freud" }
        ],
        mission: {
          name: "L'interrogatoire d'une opinion",
          time: "une demi-heure",
          need: "Une feuille, un crayon, et une opinion à laquelle tu tiens beaucoup",
          goal: "Découvrir d'où viennent tes idées, avant de décider si tu les gardes.",
          steps: [
            { text: "Écris en haut de la feuille une opinion que tu défends souvent. Par exemple : « Quand on veut, on peut. »" },
            { text: "Marx demande : « Qui a intérêt à ce qu'on pense ça ? »" },
            { text: "Nietzsche demande : « Et celui qui le dit, que veut-il montrer de lui ? »" },
            { text: "Freud demande : « Quel souvenir, quelle envie, quelle peur y a-t-il là-dessous ? »" },
            { text: "Hegel demande : « Qu'y a-t-il de vrai dans l'opinion contraire ? »" },
            { text: "Réécris ton opinion en une phrase, en tenant compte de ce que tu viens de trouver." }
          ],
          notes: [
            "« Quand on veut, on peut. » Marx : cela arrange bien ceux qui ont déjà réussi.",
            "Nietzsche : celui qui le répète a peut-être envie qu'on admire sa volonté.",
            "Freud : qui te le disait, quand tu étais petit ou petite ?",
            "Hegel : le contraire a sa part de vérité, car on ne part pas tous du même endroit. Version corrigée : « Vouloir compte beaucoup, mais ne suffit pas. »",
            "Attention au piège : savoir d'où vient une idée ne prouve pas qu'elle est fausse. Une opinion née d'une peur peut être vraie."
          ]
        }
      },
      {
        id: "toi", name: "Et toi ?",
        chapters: [
          { file: "philo.json", deck: "Philo · Sartre, Beauvoir et Camus", name: "Sartre, Beauvoir et Camus" },
          { file: "philo.json", deck: "Philo · Arendt, Weil et leur siècle", name: "Arendt, Weil et leur siècle" },
          { file: "philo.json", deck: "Philo · Expériences de pensée", name: "Expériences de pensée" },
          { file: "philo.json", deck: "Philo · Penser juste", name: "Penser juste" }
        ],
        mission: {
          name: "La vingt-quatrième lettre",
          time: "une heure, à la tombée du jour",
          need: "Du papier, une enveloppe, et ta question du carnet d'étonnement",
          goal: "Écrire la lettre suivante. Quelqu'un l'attend, et ne le sait pas encore.",
          steps: [
            { text: "Lis la dernière lettre de Chouquette, si ce n'est pas fait." },
            { text: "Reprends la question trouvée dans ta première mission. Est-ce toujours la bonne ? Sinon, choisis-en une autre." },
            { text: "Choisis à qui écrire : un ami, une grand-mère, un voisin, ou toi dans dix ans." },
            { text: "Commence par « À toi qui lis », et pose ta question dès les premières lignes." },
            { text: "Raconte une petite chose vraie, qui t'est arrivée et qui a fait naître cette question." },
            { text: "Invite à ta table un philosophe rencontré en chemin. Dis ce qu'il répondrait, puis ce qui te gêne dans sa réponse." },
            { text: "Ne conclus pas. Termine par une autre question." },
            { text: "Relis, ferme l'enveloppe, et va la déposer." }
          ],
          notes: [
            "Une demi-page suffit. Les lettres de Chouquette sont courtes exprès.",
            "Tu ne sais pas qui inviter ? Pour le bonheur : Épicure ou Aristote. Pour la justice : Rawls ou Platon. Pour la liberté : Sartre ou Spinoza. Pour l'amitié : Montaigne.",
            "La lettre à toi dans dix ans marche très bien. Écris la date sur l'enveloppe, et cache-la dans un livre que tu ne jetteras jamais.",
            "Si tu veux un indice pour ton lecteur, dessine une petite plume dans un coin."
          ]
        }
      }
    ]
  },

  biais: {
    name: "Les biais cognitifs",
    ordered: true,
    intro: "Je découvre les biais cognitifs, sans rien connaître à la psychologie.",
    title: "L'impasse des Certitudes",
    of: "des Certitudes",
    summary: "Pourquoi nous nous trompons tous dans le même sens, et comment s'en protéger : la mémoire, le hasard, les magasins, le groupe et les fausses nouvelles. À partir de 13 ans.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    tips: "Voir des pistes",
    subjects: [
      {
        id: "cerveau", name: "Ton cerveau",
        chapters: [
          { file: "biais.json", deck: "Biais · Le cerveau pressé", name: "Le cerveau pressé" },
          { file: "biais.json", deck: "Biais · Voir sans voir", name: "Voir sans voir" },
          { file: "biais.json", deck: "Biais · La mémoire qui invente", name: "La mémoire qui invente" }
        ],
        mission: {
          name: "Le mot fantôme",
          time: "15 minutes",
          need: "Deux ou trois personnes, du papier et des crayons",
          goal: "Faire naître un faux souvenir chez quelqu'un, en moins de cinq minutes.",
          steps: [
            { text: "Annonce un petit test de mémoire, et rien de plus. Chacun garde son crayon posé." },
            { text: "Lis cette liste à voix haute, un mot toutes les deux secondes : lit, repos, rêve, nuit, oreiller, réveil, couette, sieste, fatigue, ronfler, pyjama, calme." },
            { text: "Parle d'autre chose pendant une minute. Demande par exemple à chacun de compter de 50 à 0, de trois en trois." },
            { text: "Chacun écrit tous les mots dont il se souvient, sans se concerter." },
            { text: "Cherche le mot « sommeil » dans les listes. Ne dis rien encore. Demande seulement : « Es-tu sûr de l'avoir entendu ? De zéro à dix ? »" },
            { text: "Relis la liste à voix haute. Le mot n'y était pas." },
            { text: "Explique ce qui s'est passé : tu as piégé ta famille, tu lui dois bien ça. Puis demande à quelqu'un de te piéger avec une autre liste." }
          ],
          notes: [
            "Le mot « dormir » compte aussi : il n'y était pas non plus.",
            "Si personne ne se trompe, essaie cette liste, un autre jour : miel, gâteau, bonbon, chocolat, goûter, dessert, confiture, tarte, caramel, glace, biscuit, sirop. Le mot fantôme est « sucre ».",
            "Regarde aussi les mots les mieux retenus : souvent ceux du début et de la fin.",
            "Personne n'a mal répondu. Sa mémoire a retenu l'idée, puis elle a complété. Elle fait ça toute la journée.",
            "Pour voir le gorille, cherche « selective attention test » en vidéo. Ça ne marche qu'avec quelqu'un qui n'est pas au courant."
          ]
        }
      },
      {
        id: "croire", name: "Croire",
        chapters: [
          { file: "biais.json", deck: "Biais · Avoir raison à tout prix", name: "Avoir raison à tout prix" },
          { file: "biais.json", deck: "Biais · Des signes partout", name: "Des signes partout" }
        ],
        mission: {
          name: "La règle secrète",
          time: "une demi-heure",
          need: "Une personne curieuse, une feuille, et une opinion à toi",
          goal: "Voir le biais de confirmation à l'œuvre chez quelqu'un, puis chez toi.",
          steps: [
            { text: "Écris sur un papier plié : « trois nombres de plus en plus grands ». C'est ta règle secrète." },
            { text: "Dis à l'autre : « 2, 4, 6 respecte ma règle. Propose-moi d'autres suites de trois nombres, je réponds oui ou non. Annonce la règle seulement quand tu en es sûr. »" },
            { text: "Note toutes ses propositions dans deux colonnes, les « oui » et les « non »." },
            { text: "Quand la partie est finie, montrez-vous la feuille. Combien de « non » a-t-il cherchés exprès ?" },
            { text: "À toi, maintenant. Écris une opinion à laquelle tu tiens, sur un sujet pas trop grave : un jeu, une marque, un sportif, une méthode de travail." },
            { text: "Écris dessous ce qui te ferait changer d'avis. Une seule chose, précise." },
            { text: "Cherche cette chose pendant dix minutes, aussi sérieusement que si tu voulais la trouver." }
          ],
          notes: [
            "La plupart des gens proposent 8, 10, 12, puis 20, 22, 24, et annoncent « des nombres pairs ». Ils n'ont demandé que des « oui ».",
            "Les bons essais sont ceux qui ont l'air bêtes : 1, 2, 3, ou 7, 3, 50, ou 5, 5, 5.",
            "Si tu ne trouves rien qui pourrait te faire changer d'avis, c'est intéressant aussi. Ce n'est peut-être pas une opinion, mais un goût. Et un goût n'a pas besoin de preuves.",
            "Tu as sans doute trouvé des excuses à ce qui te contredisait. Note la meilleure : c'est un beau spécimen.",
            "Changer d'avis n'est pas obligatoire. Savoir pourquoi on le garde, c'est déjà beaucoup."
          ]
        }
      },
      {
        id: "hasard", name: "Le hasard et les nombres",
        chapters: [
          { file: "biais.json", deck: "Biais · Le hasard", name: "Le hasard" },
          { file: "biais.json", deck: "Biais · Les nombres qui trompent", name: "Les nombres qui trompent" },
          { file: "biais.json", deck: "Biais · Ce qui vient à l'esprit", name: "Ce qui vient à l'esprit" }
        ],
        mission: {
          name: "Le faux hasard",
          time: "20 minutes",
          need: "Deux autres personnes, une pièce de monnaie et deux feuilles",
          goal: "Reconnaître le vrai hasard du hasard inventé, au premier coup d'œil.",
          steps: [
            { text: "Sors de la pièce. Il ne faut pas que tu voies la suite." },
            { text: "La première personne lance vraiment la pièce 50 fois, et note P ou F à chaque lancer." },
            { text: "La seconde personne n'a pas de pièce. Elle invente 50 lancers, en essayant de faire le plus naturel possible." },
            { text: "Elles mélangent les deux feuilles, puis t'appellent." },
            { text: "Sur chaque feuille, entoure la plus longue série de la même lettre." },
            { text: "Annonce laquelle est vraie, et explique pourquoi." },
            { text: "Refaites la partie en changeant les rôles. Maintenant que tout le monde connaît le truc, est-ce plus difficile ?" }
          ],
          notes: [
            "La vraie feuille a presque toujours une série de quatre, cinq, six, ou même plus. Sur 50 lancers, il y a environ quatre chances sur cinq d'avoir une série d'au moins cinq.",
            "Quand on invente, on change de lettre trop souvent. Après trois P, la main a envie d'écrire F : c'est l'erreur du joueur.",
            "Tu t'es trompé ? Ça arrive aussi au hasard d'avoir l'air sage. C'est pour ça qu'on refait la partie.",
            "Un hasard trop bien réparti est suspect. Ça vaut aussi pour les mesures d'un compte rendu de physique."
          ]
        }
      },
      {
        id: "choisir", name: "Choisir",
        chapters: [
          { file: "biais.json", deck: "Biais · Gagner et perdre", name: "Gagner et perdre" },
          { file: "biais.json", deck: "Biais · Demain, c'est loin", name: "Demain, c'est loin" },
          { file: "biais.json", deck: "Biais · Au magasin", name: "Au magasin" }
        ],
        mission: {
          name: "L'inspection du magasin",
          time: "une demi-heure, pendant les courses",
          need: "Un supermarché, ou un site de vente, et de quoi noter",
          goal: "Trouver cinq pièges à biais en liberté, sans rien acheter de plus.",
          steps: [
            { text: "Avant d'entrer, écris ce qu'il faut acheter, et combien tu penses payer en tout." },
            { text: "Trouve un prix qui finit par 99, et arrondis-le. Change-t-il de tête ?" },
            { text: "Trouve un prix barré, ou une promotion. Cherche le prix au kilo ou au litre : est-ce vraiment une affaire ?" },
            { text: "Trouve un produit vendu en trois tailles. Compare les prix au kilo. L'une des trois sert-elle de leurre ?" },
            { text: "Cherche un « plus que quelques jours », un « édition limitée » ou un « offert »." },
            { text: "Dans un rayon, regarde ce qui est à hauteur de tes yeux, puis tout en bas. Compare les prix au kilo." },
            { text: "À la caisse, compare avec ta liste et ta prévision. Qu'est-ce qui s'est ajouté, et à cause de quel piège ?" }
          ],
          notes: [
            "Le prix au kilo est écrit en petit sur l'étiquette du rayon. C'est l'information la plus utile, et la moins visible.",
            "Le grand format n'est pas toujours le moins cher au kilo. Vérifie, tu auras parfois une surprise.",
            "Ce que le magasin veut vendre est souvent à hauteur des yeux. Pour les céréales et les bonbons, regarde à hauteur des yeux des petits.",
            "Sur un site : cherche les comptes à rebours, les « 12 personnes regardent cet article » et les cases déjà cochées.",
            "Un piège n'est pas toujours un mensonge. Une vraie promotion existe. Le but est de choisir toi-même, et pas de tout refuser."
          ]
        }
      },
      {
        id: "autres", name: "Les autres",
        chapters: [
          { file: "biais.json", deck: "Biais · Juger quelqu'un", name: "Juger quelqu'un" },
          { file: "biais.json", deck: "Biais · Le groupe", name: "Le groupe" }
        ],
        mission: {
          name: "L'avocat des agaçants",
          time: "une journée, quinze minutes en tout",
          need: "Une feuille, un crayon, et des gens autour de toi",
          goal: "Défendre, dans ta tête, ceux qui t'agacent. Puis voir ce que ça change.",
          steps: [
            { text: "Pendant la journée, note trois fois où quelqu'un t'agace. Écris ce que la personne a fait, et seulement ça. « Il a claqué la porte », pas « il est mal élevé »." },
            { text: "Pour chaque geste, écris la première explication qui t'est venue." },
            { text: "Ajoute deux autres explications, qui parlent de sa situation et pas de son caractère." },
            { text: "Si tu peux, renseigne-toi, sans reproche : « Ça va ? Tu avais l'air pressé tout à l'heure. »" },
            { text: "Souviens-toi d'une fois où tu as fait la même chose. Quelle était ton explication à toi ?" },
            { text: "Dernière épreuve : une fois dans la journée, sois la première voix. Pose la question que personne n'ose poser, ou dis ton désaccord, calmement." }
          ],
          notes: [
            "Il a claqué la porte : un courant d'air, une mauvaise nouvelle, les bras chargés.",
            "Elle n'a pas dit bonjour : elle ne t'a pas vu, elle pensait à son contrôle, ou elle croyait que c'était toi qui l'ignorais.",
            "Tu n'auras pas toujours la réponse. L'important est d'avoir eu trois hypothèses au lieu d'une.",
            "Comprendre n'oblige pas à tout accepter. Si quelqu'un te fait du mal, ou recommence sans arrêt, parles-en à un adulte de confiance.",
            "Pour la dernière épreuve, écoute bien : après la première question, il y en a souvent une deuxième."
          ]
        }
      },
      {
        id: "toi", name: "Toi",
        chapters: [
          { file: "biais.json", deck: "Biais · Se surestimer", name: "Se surestimer" },
          { file: "biais.json", deck: "Biais · Se croire au centre", name: "Se croire au centre" }
        ],
        mission: {
          name: "Le vélo et la chanson",
          time: "une demi-heure",
          need: "Du papier, un crayon, une table, et une personne qui a de l'oreille",
          goal: "Mesurer l'écart entre ce que tu crois savoir et ce que tu sais.",
          steps: [
            { text: "Note de zéro à dix : « Je sais comment est fait un vélo. »" },
            { text: "Dessine un vélo de mémoire, avec le cadre, les pédales et la chaîne. Interdiction de regarder." },
            { text: "Compare avec un vrai vélo, ou une photo. Pourrait-on rouler sur le tien ? Remets-toi une note." },
            { text: "Deuxième partie. Choisis cinq chansons que tout le monde connaît. Écris combien l'autre en trouvera, d'après toi." },
            { text: "Tapote chaque chanson sur la table, du bout du doigt, sans fredonner. L'autre a le droit à une réponse par chanson." },
            { text: "Comptez, puis échangez les rôles." },
            { text: "Pour finir, explique à voix haute une leçon que tu penses savoir, sans ouvrir ton cahier. Note l'endroit où tu cales." }
          ],
          notes: [
            "Erreurs classiques du vélo : une chaîne qui passe autour des deux roues, des pédales fixées à la roue avant, ou un cadre qui empêche de tourner.",
            "La chaîne relie les pédales à la roue arrière, et seulement à elle.",
            "Pour les chansons, une sur cinq est déjà un bon résultat. Celui qui tapote est presque toujours étonné, et un peu vexé.",
            "Quand tu écoutes, pense à ce que tu ressentais quand tu tapotais. C'est exactement ce que vit un prof devant une classe perdue.",
            "L'endroit où tu cales est la meilleure chose à réviser ce soir."
          ]
        }
      },
      {
        id: "defense", name: "Se défendre",
        chapters: [
          { file: "biais.json", deck: "Biais · Les écrans et les infos", name: "Les écrans et les infos" },
          { file: "biais.json", deck: "Biais · Les études à relire", name: "Les études à relire" },
          { file: "biais.json", deck: "Biais · La boîte à outils", name: "La boîte à outils" }
        ],
        mission: {
          name: "Le carnet de prévisions",
          time: "20 minutes, puis 10 minutes une semaine plus tard",
          need: "Une feuille, un crayon, et la patience d'attendre sept jours",
          goal: "Découvrir à quel point tu peux te faire confiance.",
          steps: [
            { text: "Écris dix prévisions pour la semaine, qu'on pourra vérifier. « Il pleuvra samedi. » « J'aurai fini ce livre. » « Mon équipe gagnera. »" },
            { text: "À côté de chacune, écris à quel point tu en es sûr : 50, 60, 70, 80, 90 ou 100 %." },
            { text: "Ajoute une prévision de durée : combien de minutes te prendra un devoir précis ? Chronomètre-le." },
            { text: "Choisis un projet de la semaine, et fais son pré-mortem : « C'est raté. Que s'est-il passé ? » Trois raisons, et une parade pour chacune." },
            { text: "Plie la feuille, et range-la. Interdiction de corriger." },
            { text: "Une semaine après, ouvre-la et coche ce qui était juste." },
            { text: "Additionne tes pourcentages et divise par 100 : c'est le nombre de bonnes réponses que tu attendais. Compare avec le vrai." }
          ],
          notes: [
            "Exemple : dix prévisions à 80 % font 800, donc 8 bonnes réponses attendues. Si tu en as 5, tu te surestimes.",
            "« 50 % » veut dire « je n'en sais rien ». C'est une réponse honnête, et sous-utilisée.",
            "Regarde surtout tes « 100 % ». Si l'un d'eux est faux, encadre-le.",
            "Dix prévisions, c'est peu : le hasard y joue beaucoup. Recommence plusieurs semaines avant de conclure quoi que ce soit.",
            "Pour la durée du devoir, garde le résultat. La prochaine fois, tu auras une vraie mesure au lieu d'un espoir.",
            "Te voilà au bout de l'impasse. Il n'y avait pas de certitude au fond, seulement de meilleures questions. Fais demi-tour : c'est le but."
          ]
        }
      }
    ]
  },

  vietnamien: {
    name: "Le vietnamien",
    ordered: true,
    intro: "Je débute en vietnamien, sans rien connaître à la langue. J'apprends l'accent de Hanoï.",
    title: "La ruelle des Six Tons",
    of: "des Six Tons",
    summary: "Les bases pour se débrouiller : les six tons, lire, se présenter, faire des phrases, compter, commander un phở et demander son chemin. Aucune connaissance nécessaire.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    tips: "Voir des conseils",
    subjects: [
      {
        id: "sons", name: "Lire et écouter",
        chapters: [
          { file: "vietnamien.json", deck: "Vietnamien · Premier contact", name: "Premier contact" },
          { file: "vietnamien.json", deck: "Vietnamien · Les six tons", name: "Les six tons" },
          { file: "vietnamien.json", deck: "Vietnamien · Les voyelles", name: "Les voyelles" },
          { file: "vietnamien.json", deck: "Vietnamien · Les consonnes", name: "Les consonnes" }
        ],
        mission: {
          name: "Le fantôme et le plant de riz",
          time: "20 minutes",
          need: "Un téléphone ou un ordinateur avec du son, une feuille et un endroit où personne ne t'entend",
          goal: "Entendre les six tons, puis les faire reconnaître à une machine.",
          steps: [
            { text: "Trouve une voix vietnamienne : le bouton « Écouter » des fiches ou, s'il n'apparaît pas, Google Traduction réglé sur le vietnamien." },
            { text: "Fais-lui dire ces six mots, un par un, deux fois chacun.", code: "ma\nmà\nmá\nmả\nmã\nmạ" },
            { text: "Sur la feuille, dessine le chemin de la voix pour chacun : une ligne plate, une pente, une montée, une vallée, une ligne cassée, une chute." },
            { text: "Répète-les en suivant ton dessin du doigt. Exagère : au début, trop, c'est juste assez." },
            { text: "Change le clavier de ton téléphone pour le vietnamien, ou ouvre le micro de Google Traduction. Dis « xin chào », puis « cảm ơn », puis « phở »." },
            { text: "Regarde ce qui s'écrit. Recommence jusqu'à ce que la machine écrive les bons accents." },
            { text: "Pour finir, dis « bạn », « bàn » et « bán ». Combien en a-t-elle reconnu : l'ami, la table, la vente ?" }
          ],
          notes: [
            "La machine n'a pas toujours raison : sur un mot seul, elle devine beaucoup. Deux sur trois, c'est déjà très bien.",
            "Si la voix prononce le d de « áo dài » comme un y, elle a l'accent du Sud. Elle confondra aussi « mả » et « mã ». Ce n'est pas ton oreille.",
            "Le ton le plus difficile est « mã », celui qui se casse. Fais d'abord les cinq autres.",
            "Le plus gros piège est ta voix de Français, qui monte pour poser une question et descend en fin de phrase. Ici, seul le signe commande.",
            "Pas de bouton « Écouter » ? Ton appareil n'a pas de voix vietnamienne. On peut souvent en ajouter une, dans les réglages, du côté de la langue ou de la synthèse vocale."
          ]
        }
      },
      {
        id: "rencontre", name: "Faire connaissance",
        chapters: [
          { file: "vietnamien.json", deck: "Vietnamien · Bonjour, merci, pardon", name: "Bonjour, merci, pardon" },
          { file: "vietnamien.json", deck: "Vietnamien · Je, tu : une affaire de famille", name: "Je et tu" },
          { file: "vietnamien.json", deck: "Vietnamien · Se présenter", name: "Se présenter" },
          { file: "vietnamien.json", deck: "Vietnamien · La famille", name: "La famille" }
        ],
        mission: {
          name: "Ton arbre, en vietnamien",
          time: "une demi-heure",
          need: "Une grande feuille, des feutres, et ta famille ou tes amis, même en photo",
          goal: "Dessiner les tiens avec les bons mots, et te présenter à voix haute sans lire.",
          steps: [
            { text: "Dessine ton arbre, avec les vrais liens : parents, grands-parents, frères et sœurs, oncles et tantes. Tu peux y mettre tes amis ou ton chat." },
            { text: "Sous chaque personne, écris le mot vietnamien, accents compris : bố, mẹ, ông, bà, anh, chị, em…" },
            { text: "À côté, écris comment tu dis « je » quand tu lui parles. Avec tes parents, c'est « con »." },
            { text: "Choisis trois personnes, et salue-les avec le bon mot : « Chào… » Elles n'ont pas besoin de comprendre." },
            { text: "Présente quelqu'un à quelqu'un d'autre : « Đây là… tôi. »" },
            { text: "Prépare ta présentation : ton nom, ton pays, et que tu parles un peu vietnamien.", code: "Xin chào!\nTôi tên là …\nTôi là người …\nTôi nói được một chút tiếng Việt." },
            { text: "Dis-la trois fois en lisant, puis une fois sans la feuille, en te filmant si tu veux." }
          ],
          notes: [
            "Avec ton grand frère : lui est « anh », toi « em ». Avec ta petite sœur, c'est toi qui es « anh » ou « chị », et elle « em ».",
            "Avec tes grands-parents, tu es « cháu », dans le Nord. Le mot veut dire petit-enfant, mais aussi neveu ou nièce.",
            "Pour un oncle ou une tante : « bác » s'il est l'aîné de ton parent. Sinon, « chú » pour le petit frère de ton père, et « cô » pour sa petite sœur. Côté mère, c'est « cậu » et « dì ».",
            "Pour le chat, « con mèo » convient. Il ne répondra pas davantage en vietnamien.",
            "Une erreur de pronom n'est pas grave : les Vietnamiens eux-mêmes hésitent, et demandent l'âge."
          ]
        }
      },
      {
        id: "phrases", name: "Faire des phrases",
        chapters: [
          { file: "vietnamien.json", deck: "Vietnamien · Des verbes qui ne bougent pas", name: "Les verbes" },
          { file: "vietnamien.json", deck: "Vietnamien · Oui, non, et les questions", name: "Oui, non, et les questions" },
          { file: "vietnamien.json", deck: "Vietnamien · Un chat, deux livres, trois bananes", name: "Un chat, deux livres" }
        ],
        mission: {
          name: "La machine à phrases",
          time: "une demi-heure",
          need: "Une feuille, des ciseaux et un crayon",
          goal: "Fabriquer vingt phrases avec dix-huit mots, sans rien conjuguer.",
          steps: [
            { text: "Découpe dix-huit petits papiers et écris un mot sur chacun.", code: "tôi, bạn, mèo\năn, uống, thích, muốn\nphở, cá, trà, cà phê\nkhông, có, đã, đang, sẽ\ngì, rồi" },
            { text: "Pose trois papiers : qui, fait quoi, quoi. Lis la phrase à voix haute, et dis ce qu'elle raconte." },
            { text: "Ajoute « không » devant le verbe. Puis remplace-le par « đã », « đang » et « sẽ ». Quatre phrases de plus." },
            { text: "Transforme-la en question avec « có… không? » Il te manque un papier : fabrique un second « không », ou enlève « có »." },
            { text: "Remplace la fin par « gì ». Qu'as-tu demandé ?" },
            { text: "Continue jusqu'à vingt phrases, et note la plus absurde." },
            { text: "Ferme les yeux, tire trois papiers, et remets-les dans le bon ordre, si c'est possible." }
          ],
          notes: [
            "Exemple complet : Mèo ăn cá. Mèo không ăn cá. Mèo đã ăn cá. Mèo đang ăn cá. Mèo sẽ ăn cá. Mèo có ăn cá không? Mèo ăn gì? Mèo ăn cá rồi.",
            "Deux verbes peuvent se suivre : Tôi muốn ăn phở. Tôi thích uống trà.",
            "« Cá ăn mèo » est une phrase parfaitement correcte. C'est le poisson qui a changé.",
            "Évite « đã » et « rồi » dans la même phrase pour commencer. Ça existe, mais un seul suffit.",
            "Pas besoin de relire une règle : si la phrase suit l'ordre « qui, fait quoi, quoi », elle a toutes les chances d'être bonne."
          ]
        }
      },
      {
        id: "compter", name: "Compter",
        chapters: [
          { file: "vietnamien.json", deck: "Vietnamien · Compter jusqu'à dix", name: "Jusqu'à dix" },
          { file: "vietnamien.json", deck: "Vietnamien · Les grands nombres et les prix", name: "Grands nombres et prix" },
          { file: "vietnamien.json", deck: "Vietnamien · L'heure et les jours", name: "L'heure et les jours" }
        ],
        mission: {
          name: "Une journée en chiffres",
          time: "15 minutes, réparties sur une journée",
          need: "Un escalier, une montre, un téléphone et un ticket de caisse",
          goal: "Dire en vietnamien tous les nombres que tu croises.",
          steps: [
            { text: "Monte un escalier en comptant les marches à voix basse : một, hai, ba… Redescends en comptant à l'envers." },
            { text: "Trois fois dans la journée, dis l'heure : « Bây giờ là… giờ. » Arrondis à la demi-heure avec « rưỡi »." },
            { text: "Dis ton numéro de téléphone, chiffre par chiffre, en commençant par « không »." },
            { text: "Dis ton âge, puis celui d'une personne de ta famille : « Tôi … tuổi. »" },
            { text: "Dis la date du jour : d'abord le jour de la semaine, puis « ngày », puis « tháng ».", code: "Hôm nay là thứ …, ngày …, tháng …" },
            { text: "Prends un ticket de caisse, et choisis trois articles. Multiplie chaque prix par 28 000, à la calculatrice, et annonce-le en « nghìn »." },
            { text: "Le soir, compte jusqu'à cent, de dix en dix." }
          ],
          notes: [
            "De dix en dix : mười, hai mươi, ba mươi, bốn mươi, năm mươi, sáu mươi, bảy mươi, tám mươi, chín mươi, một trăm.",
            "Un article à 2,50 € donne 70 000 dongs : « bảy mươi nghìn ». Arrondis toujours au millier.",
            "Pour les jours du mois de 1 à 10, on ajoute souvent « mùng » : mùng một, mùng hai. « Ngày một » se comprend aussi.",
            "Les pièges du jour : 15 est « mười lăm », 21 est « hai mươi mốt », mercredi est « thứ tư » et avril, « tháng tư ».",
            "Le taux de 28 000 dongs pour un euro date de la fin de 2026. Il bouge : vérifie avant de partir en voyage."
          ]
        }
      },
      {
        id: "table", name: "À table",
        chapters: [
          { file: "vietnamien.json", deck: "Vietnamien · Boire et manger", name: "Boire et manger" },
          { file: "vietnamien.json", deck: "Vietnamien · Commander et payer", name: "Commander et payer" }
        ],
        mission: {
          name: "Anh ơi, cho tôi một bát phở !",
          time: "le temps d'un repas",
          need: "Un restaurant vietnamien ou, sinon, ta cuisine et quelqu'un pour jouer le serveur",
          goal: "Commander, remercier et demander l'addition en vietnamien.",
          steps: [
            { text: "Avant d'y aller, cherche le menu en ligne. Repère les mots que tu connais : phở, bò, gà, cá, cơm, trà." },
            { text: "Prépare tes trois phrases, et répète-les en chemin.", code: "Cho tôi một … ạ.\nKhông cay ạ.\nTính tiền ạ!" },
            { text: "Dis bonjour en entrant. Si la personne te répond en vietnamien, respire : tu connais « Tôi nói được một chút tiếng Việt »." },
            { text: "Commande au moins une chose en vietnamien." },
            { text: "Après la première bouchée, dis ce que tu en penses : « Ngon quá! »" },
            { text: "Demande comment se dit un plat ou un ingrédient que tu ne connais pas, en le montrant : « Cái này là gì? »" },
            { text: "Demande l'addition, remercie, et dis au revoir. Note un mot nouveau en sortant." }
          ],
          notes: [
            "Choisis « anh », « chị », « cô » ou « chú » en regardant la personne. Dans le doute, un simple « ạ » à la fin rend tout poli.",
            "Beaucoup de familles vietnamiennes de France viennent du Sud. Elles diront « tô » pour le bol, « dạ » pour oui, et « y » là où tu as appris « z ».",
            "Tout le personnel d'un restaurant vietnamien ne parle pas vietnamien. Si c'est le cas, souris, et garde ta phrase pour la prochaine fois.",
            "À la maison, le faux serveur peut tenir la feuille des réponses. Il a le droit de dire « Đắt quá! » à ta place.",
            "On te répond en français ? C'est normal. Tu as quand même commandé en vietnamien."
          ]
        }
      },
      {
        id: "ville", name: "En ville",
        chapters: [
          { file: "vietnamien.json", deck: "Vietnamien · Demander son chemin", name: "Demander son chemin" },
          { file: "vietnamien.json", deck: "Vietnamien · Se débrouiller", name: "Se débrouiller" }
        ],
        mission: {
          name: "Le chauffeur de xe ôm",
          time: "une demi-heure",
          need: "Une autre personne, un petit objet à cacher, et un appartement, un jardin ou un parc",
          goal: "Guider quelqu'un jusqu'à un trésor sans un mot de français.",
          steps: [
            { text: "Apprends cinq ordres à l'autre personne : ce sont les seuls mots permis.", code: "đi thẳng = tout droit\nrẽ trái = à gauche\nrẽ phải = à droite\ndừng = stop\nđi chậm = doucement" },
            { text: "Cache l'objet pendant qu'elle ferme les yeux. Annonce « gần » quand elle s'approche, et « xa » quand elle s'éloigne." },
            { text: "Guide-la jusqu'au trésor. Si elle ne comprend pas, elle doit dire « Tôi không hiểu », et tu répètes." },
            { text: "Échangez les rôles. C'est plus difficile d'écouter que de parler." },
            { text: "Dernière partie, seul : ouvre une carte en ligne et cherche « Ga Hà Nội ». Choisis un restaurant à quelques rues de là." },
            { text: "Décris le chemin à voix haute, de la gare au restaurant, comme si tu parlais au chauffeur. Termine par « Dừng ở đây ạ! »" },
            { text: "Récompense : commande, trouve ça délicieux, et paie. Tu sais tout faire." }
          ],
          notes: [
            "Un exemple de trajet : « Anh ơi, cho tôi đi phố … Đi thẳng. Rẽ phải. Đi thẳng. Rẽ trái. Dừng ở đây ạ. Bao nhiêu tiền? »",
            "« Trái » et « phải » se mélangent au début. « Phải » veut aussi dire juste : la droite, le bon droit.",
            "Sur la carte, beaucoup de rues du centre de Hanoï commencent par « Phố » ou « P. », et les avenues par « Đường ».",
            "Te voilà au bout de la ruelle. Pour continuer : des chansons avec les paroles, une application d'échange avec des Vietnamiens, et la dame du restaurant, qui te demandera de tes nouvelles.",
            "Et si quelqu'un te dit que tu parles bien : « Dạ, một chút thôi ạ. »"
          ]
        }
      }
    ]
  },

  tennis: {
    name: "Le tennis",
    ordered: true,
    intro: "Je débute et je découvre le tennis.",
    title: "Le boulevard des Champions",
    of: "des Champions",
    summary: "Les règles, les coups, les tournois, et les champions à travers les âges, avec une étape sur les championnes et une sur les Français. Dès 10 ans.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    tips: "Voir des conseils",
    subjects: [
      {
        id: "bases", name: "Premiers pas",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Le terrain et la raquette", name: "Le terrain et la raquette" },
          { file: "tennis.json", deck: "Tennis · Compter les points", name: "Compter les points" },
          { file: "tennis.json", deck: "Tennis · Les règles à connaître", name: "Les règles à connaître" }
        ],
        mission: {
          name: "L'arbitre de salon",
          time: "30 minutes",
          need: "Un match à la télévision ou en vidéo, une feuille et un crayon",
          goal: "Tenir le score d'un set, tout seul, sans te faire souffler par l'écran.",
          steps: [
            { text: "Cache le score affiché à l'écran avec une feuille ou un bout de carton." },
            { text: "Note qui sert au premier jeu. Cette personne aura toujours son score en premier." },
            { text: "Après chaque point, annonce le score à voix haute : 15-0, 15 partout, 30-15…" },
            { text: "À chaque fin de jeu, écris le score du set. Les joueurs changent-ils de côté au moment où tu l'attends ?" },
            { text: "Guette trois choses : un « let », une double faute, un avantage." },
            { text: "Au bout de six jeux, enlève le carton. Avais-tu le bon score ?" },
            { text: "Bonus : coupe le son, et annonce « jeu », « set » et « match » comme un vrai arbitre." }
          ],
          notes: [
            "Perdu ? Attends la fin du jeu : on repart de zéro, et le set se compte facilement.",
            "À 40 partout, dis « égalité », puis « avantage » et le nom du joueur.",
            "Ils changent de côté quand le total des jeux est impair : 1-0, 2-1, 3-2…",
            "Si l'arbitre annonce en anglais : « love » c'est zéro, « deuce » c'est égalité, « all » c'est partout."
          ]
        }
      },
      {
        id: "jeu", name: "Raquette en main",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Les coups", name: "Les coups" },
          { file: "tennis.json", deck: "Tennis · Les effets", name: "Les effets" },
          { file: "tennis.json", deck: "Tennis · Jouer malin", name: "Jouer malin" }
        ],
        mission: {
          name: "Vingt échanges",
          time: "45 minutes",
          need: "Une raquette, trois balles (molles si possible), des chaussures de sport, et un partenaire ou un mur",
          goal: "Faire passer la balle vingt fois de suite. Sans frapper fort, c'est tout le secret.",
          steps: [
            { text: "Échauffe-toi cinq minutes : petits pas de côté, cercles avec les bras, montées de genoux." },
            { text: "Fais rebondir la balle sur ta raquette, puis au sol, vingt fois de chaque." },
            { text: "Mets-toi à quelques mètres du mur ou de ton partenaire, et joue tout doucement. Compte les coups." },
            { text: "Fais un petit saut sur place juste avant que l'autre frappe, ou que la balle touche le mur." },
            { text: "Dix échanges de suite ? Recule d'un grand pas, et recommence." },
            { text: "Essaie de brosser la balle de bas en haut. Que fait-elle après le rebond ?" },
            { text: "Essaie maintenant de haut en bas. Et là ?" },
            { text: "Note ton record, avec la date. Reviens le battre dans une semaine." }
          ],
          notes: [
            "Balle liftée : elle plonge, puis rebondit haut. Balle coupée : elle flotte, puis reste basse.",
            "La balle part toujours trop loin ? Raccourcis ton geste, et vise un point juste au-dessus du filet, ou d'une ligne à un mètre de haut sur le mur.",
            "Mal au coude ou au poignet : on s'arrête. Une balle plus molle et un geste plus lent règlent souvent le problème.",
            "Beaucoup de villes ont un mur ou un court en accès libre. Demande à la mairie ou au club."
          ]
        }
      },
      {
        id: "tournois", name: "Les grands tournois",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Les surfaces", name: "Les surfaces" },
          { file: "tennis.json", deck: "Tennis · Les quatre Grands Chelems", name: "Les quatre Grands Chelems" },
          { file: "tennis.json", deck: "Tennis · Roland-Garros", name: "Roland-Garros" }
        ],
        mission: {
          name: "Le Grand Chelem de la maison",
          time: "un après-midi",
          need: "Quatre à huit joueurs, une grande feuille, et un jeu rapide : ping-pong, ballon de baudruche, dames ou cartes",
          goal: "Organiser un vrai tournoi, avec un tableau, des têtes de série et une coupe.",
          steps: [
            { text: "Choisis un jeu où une partie dure moins de dix minutes, et donne un nom à ton tournoi." },
            { text: "Dessine le tableau : huit places, donc trois tours. S'il manque du monde, certains passent le premier tour sans jouer." },
            { text: "Désigne deux têtes de série, les plus forts à ce jeu. Où faut-il les placer ?" },
            { text: "Tire les autres au sort, devant tout le monde." },
            { text: "Garde une place pour une wild-card : qui invites-tu, et pourquoi ?" },
            { text: "Fixe les règles avant de commencer : score, changement de côté, jeu décisif." },
            { text: "Joue, remplis le tableau, et remets la coupe. Un saladier fera très bien l'affaire." }
          ],
          notes: [
            "Les deux têtes de série vont aux deux bouts du tableau : elles ne peuvent se croiser qu'en finale.",
            "Passer un tour sans jouer s'appelle être « exempt ». On l'accorde d'abord aux têtes de série.",
            "Avec huit joueurs, il faut sept matchs. C'est toujours un de moins que le nombre de joueurs.",
            "Pour que les premiers battus ne s'ennuient pas, prévois une « consolante » : un petit tableau entre perdants du premier tour."
          ]
        }
      },
      {
        id: "circuit", name: "Le circuit et le club",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Le classement", name: "Le classement" },
          { file: "tennis.json", deck: "Tennis · En équipe et en double", name: "En équipe et en double" },
          { file: "tennis.json", deck: "Tennis · Jouer en club", name: "Jouer en club" }
        ],
        mission: {
          name: "Pousser la porte d'un club",
          time: "une heure",
          need: "Un club près de chez toi, et des chaussures de sport au cas où",
          goal: "Voir du tennis en vrai, à deux mètres, et poser tes questions à ceux qui jouent.",
          steps: [
            { text: "Trouve le club le plus proche, et regarde quand il est ouvert au public." },
            { text: "Sur place, repère la surface. Est-ce de la terre battue, du dur, autre chose ?" },
            { text: "Regarde un match ou un cours pendant dix minutes. Combien de frappes durent les points ?" },
            { text: "Demande à quelqu'un son classement, et ce qu'il veut dire. C'est la question qui fait parler tout le monde." },
            { text: "Demande s'il y a une séance d'essai, et si l'on prête les raquettes." },
            { text: "Si un court est libre, joue. Même mal. Surtout mal." },
            { text: "En sortant, décide : est-ce que ça te donne envie ?" }
          ],
          notes: [
            "Beaucoup de clubs proposent une séance d'essai ou des portes ouvertes, souvent en septembre et au printemps.",
            "De la poudre rouge sur les chaussures : terre battue. Un sol peint, bleu ou vert : dur. Un tapis avec du sable : gazon synthétique ou terre artificielle.",
            "Chez les amateurs, la plupart des points finissent par une faute, en quelques frappes. Tu le savais déjà.",
            "Sur terre battue, on passe le filet et on balaie les lignes en partant. Fais-le, on te prendra pour un habitué."
          ]
        }
      },
      {
        id: "hier", name: "Les champions d'hier",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Du jeu de paume à Wimbledon", name: "Du jeu de paume à Wimbledon" },
          { file: "tennis.json", deck: "Tennis · Les pionniers", name: "Les pionniers" },
          { file: "tennis.json", deck: "Tennis · Borg, McEnroe et les fortes têtes", name: "Borg, McEnroe et les fortes têtes" }
        ],
        mission: {
          name: "Le duel des époques",
          time: "une heure",
          need: "Un écran, et deux résumés de matchs : une finale des années 1970 ou 1980, et une finale récente",
          goal: "Voir de tes yeux comment le tennis a changé, puis le raconter à quelqu'un.",
          steps: [
            { text: "Cherche un résumé de la finale de Wimbledon 1980, Borg contre McEnroe." },
            { text: "Regarde les raquettes, les tenues, la couleur des balles. Note trois différences avec aujourd'hui." },
            { text: "Compte les frappes de cinq points. Qui monte au filet ?" },
            { text: "Cherche maintenant un résumé de la finale de Roland-Garros 2025, Alcaraz contre Sinner. Compte encore cinq points." },
            { text: "Lequel des deux matchs te plaît le plus ? Trouve deux raisons." },
            { text: "Raconte le jeu décisif de 1980 à quelqu'un, en une minute, comme un conte. Ménage le suspense." }
          ],
          notes: [
            "À voir en 1980 : petites raquettes en bois, shorts courts, balles blanches, et un joueur presque toujours au filet, McEnroe.",
            "À voir en 2025 : des frappes énormes du fond du court, des glissades, des revers à deux mains, très peu de volées.",
            "Compare ce qui est comparable : l'un se joue sur herbe, l'autre sur terre battue. La surface explique une partie de la différence.",
            "Pour bien raconter : plante le décor (le glaçon et le volcan), fais durer (18 à 16), et garde le vainqueur du match pour la fin."
          ]
        }
      },
      {
        id: "aujourdhui", name: "Le règne des géants",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Les années Sampras et Agassi", name: "Les années Sampras et Agassi" },
          { file: "tennis.json", deck: "Tennis · Federer, Nadal et Djokovic", name: "Federer, Nadal et Djokovic" },
          { file: "tennis.json", deck: "Tennis · La relève", name: "La relève" }
        ],
        mission: {
          name: "Le carnet du supporter",
          time: "trois matchs, sur un mois",
          need: "Un petit carnet, et le programme des prochains tournois",
          goal: "Choisir un joueur ou une joueuse, le suivre pour de vrai, et savoir pourquoi on l'aime.",
          steps: [
            { text: "Choisis quelqu'un qui joue en ce moment. Pas forcément le numéro 1." },
            { text: "Note son âge, son pays, son classement, sa main et son type de revers." },
            { text: "Écris d'avance son point fort et son point faible, d'après ce que tu crois." },
            { text: "Regarde un match, ou un résumé. Corrige ta fiche." },
            { text: "Recommence avec deux autres matchs, dont un perdu. Que fait-il quand ça va mal ?" },
            { text: "Écris une phrase : « J'aime sa façon de… »" },
            { text: "Compare avec quelqu'un qui soutient un autre joueur, et essayez de vous convaincre." }
          ],
          notes: [
            "Une bonne piste : quelqu'un de ton âge ou presque, de ta région, ou qui te ressemble dans le jeu ou le caractère.",
            "Regarde les matchs perdus : c'est là qu'on voit le caractère.",
            "Les classements changent chaque lundi, sauf pendant les deux semaines d'un Grand Chelem.",
            "Être supporter, ce n'est pas siffler les autres. On peut applaudir un beau point de l'adversaire. C'est même assez élégant."
          ]
        }
      },
      {
        id: "championnes", name: "Les championnes",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Elles ont ouvert la voie", name: "Elles ont ouvert la voie" },
          { file: "tennis.json", deck: "Tennis · Les reines du court", name: "Les reines du court" },
          { file: "tennis.json", deck: "Tennis · Les championnes d'aujourd'hui", name: "Les championnes d'aujourd'hui" }
        ],
        mission: {
          name: "L'interview impossible",
          time: "45 minutes",
          need: "Une feuille, un crayon, et une personne pour jouer avec toi",
          goal: "Faire revivre une championne du passé, assez bien pour que les autres veuillent la connaître.",
          steps: [
            { text: "Choisis ta championne : Lottie Dod, Althea Gibson, Billie Jean King, Evonne Goolagong, ou une autre." },
            { text: "Relis ses fiches, et cherche deux faits de plus dans un livre ou sur un site sérieux." },
            { text: "Écris cinq questions qu'un journaliste lui poserait. Au moins une doit être gênante." },
            { text: "Écris ses réponses, courtes, comme elle aurait pu les dire." },
            { text: "Joue l'interview avec quelqu'un. L'un pose les questions, l'autre répond." },
            { text: "À la fin, dis au public ce qui est vrai, et ce que tu as inventé." },
            { text: "Pour finir : que lui demanderais-tu, toi, si tu pouvais ?" }
          ],
          notes: [
            "Exemple, pour Althea Gibson : « New York vous a fêtée, et un hôtel vous a refusée. Lequel des deux souvenirs est le plus fort ? »",
            "Exemple, pour Billie Jean King : « Et si vous aviez perdu contre Bobby Riggs ? »",
            "Pour vérifier un fait, trouve-le à deux endroits différents, qui ne se recopient pas.",
            "Séparer le vrai de l'inventé est très important : c'est ce qui fait la différence entre une interview imaginaire et une fausse nouvelle."
          ]
        }
      },
      {
        id: "bleus", name: "Les Français",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Les Mousquetaires", name: "Les Mousquetaires" },
          { file: "tennis.json", deck: "Tennis · De Noah à Fils", name: "De Noah à Fils" },
          { file: "tennis.json", deck: "Tennis · Les Françaises", name: "Les Françaises" }
        ],
        mission: {
          name: "L'équipe de France de tous les temps",
          time: "30 minutes",
          need: "Une feuille, un crayon, et si possible quelqu'un qui n'est pas d'accord avec toi",
          goal: "Composer l'équipe idéale, toutes époques mélangées, et la défendre.",
          steps: [
            { text: "Il te faut deux joueuses de simple. Qui choisis-tu, de Broquedis à Boisson ?" },
            { text: "Il te faut deux joueurs de simple, de Decugis à Fils." },
            { text: "Compose un double mixte. Pense à ceux qui se complètent, pas seulement aux plus forts." },
            { text: "Choisis la surface de la rencontre. Elle doit aider ton équipe." },
            { text: "Nomme un capitaine ou une capitaine. Qui saurait calmer tout le monde ?" },
            { text: "Présente ton équipe en une minute, avec une bonne raison pour chaque nom." },
            { text: "Fais composer une autre équipe à quelqu'un, et votez." }
          ],
          notes: [
            "Une équipe qui a de l'allure : Lenglen et Mauresmo, Cochet et Noah.",
            "Un mixte solide : Lenglen et Decugis. Ils ont vraiment gagné l'or olympique ensemble, en 1920.",
            "Capitaine : Noah a gagné la Coupe Davis trois fois sur le banc, et la Coupe des femmes en 1997. Simonne Mathieu, elle, a commandé pour de vrai.",
            "On ne peut pas comparer les époques sérieusement. C'est exactement pour ça que c'est amusant."
          ]
        }
      },
      {
        id: "tribune", name: "Briller en tribune",
        chapters: [
          { file: "tennis.json", deck: "Tennis · Parler comme un commentateur", name: "Parler comme un commentateur" },
          { file: "tennis.json", deck: "Tennis · Les histoires à raconter", name: "Les histoires à raconter" },
          { file: "tennis.json", deck: "Tennis · L'arbitre et les bonnes manières", name: "L'arbitre et les bonnes manières" }
        ],
        mission: {
          name: "Au micro !",
          time: "30 minutes",
          need: "Un match à l'écran, le son coupé, et un public, même d'une seule personne",
          goal: "Commenter un match en direct, comme à la télévision.",
          steps: [
            { text: "Avant le match, prépare trois choses sur chaque joueur : son pays, son style, une histoire." },
            { text: "Coupe le son. Présente les joueurs, la surface et l'enjeu en trente secondes." },
            { text: "Pendant le point, tais-toi ou presque. Juste après, dis ce qui s'est passé, et pourquoi." },
            { text: "Place au moins cinq de ces mots : break, jeu blanc, contre-pied, passing, boiser, arroser, débreaker." },
            { text: "Pendant une pause, raconte une histoire : la buse Rufus, la perruque d'Agassi, ou le match de trois jours." },
            { text: "Avant un point important, dis où tu penses que le service va partir. Avais-tu raison ?" },
            { text: "À la fin, interviewe le vainqueur. Quelqu'un dans la pièce fera bien la réponse." }
          ],
          notes: [
            "Le secret des bons commentateurs : ils laissent respirer le match. Le silence fait aussi partie du commentaire.",
            "Pour expliquer un point, une cause suffit : « Il l'a fait courir à gauche, et tout le côté droit était vide. »",
            "À éviter : « le septième jeu est décisif ». Tu sais maintenant que c'est faux.",
            "Réponse classique du vainqueur : « Je prends les matchs les uns après les autres. » Le public est prié de garder son sérieux."
          ]
        }
      }
    ]
  },

  foot: {
    name: "Le foot",
    ordered: true,
    intro: "Je débute et je découvre le foot.",
    title: "La place du Ballon rond",
    of: "du Ballon rond",
    summary: "Les règles, le jeu, les compétitions, les grands clubs, et les champions à travers les âges, avec une étape sur les championnes et une sur les Français. Dès 10 ans.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    tips: "Voir des conseils",
    subjects: [
      {
        id: "bases", name: "Premiers pas",
        chapters: [
          { file: "foot.json", deck: "Football · Le terrain et le match", name: "Le terrain et le match" },
          { file: "foot.json", deck: "Football · Les règles du jeu", name: "Les règles du jeu" },
          { file: "foot.json", deck: "Football · L'arbitre et les fautes", name: "L'arbitre et les fautes" }
        ],
        mission: {
          name: "Sifflet en bouche",
          time: "30 minutes",
          need: "Un match à la télévision ou en vidéo, une feuille, un crayon, un bout de papier jaune et un rouge",
          goal: "Décider avant l'arbitre, et voir combien de fois vous êtes d'accord.",
          steps: [
            { text: "Choisis un match et prépare deux colonnes : « d'accord » et « pas d'accord »." },
            { text: "Coupe le son : les commentateurs te souffleraient la réponse." },
            { text: "À chaque coup de sifflet, dis tout de suite ce que c'est : touche, corner, faute, hors-jeu ?" },
            { text: "Regarde ce que l'arbitre fait, et coche la bonne colonne." },
            { text: "Pour chaque faute, lève ton carton si tu en donnerais un. Et lui ?" },
            { text: "Guette un geste d'avantage : les deux bras tendus vers l'avant." },
            { text: "Au bout de vingt minutes, compte. Au-dessus de sept sur dix, tu peux demander un sifflet à Noël." }
          ],
          notes: [
            "Bras tendu sur le côté : il montre dans quel sens le ballon repart. Bras levé tout droit : coup franc indirect.",
            "Pour le hors-jeu, arrête la vidéo au moment où la passe part, pas quand elle arrive.",
            "Tu n'es pas d'accord avec lui ? Regarde le ralenti une seule fois. Lui n'en a pas toujours un.",
            "Si tu changes d'avis après avoir revu l'action, bravo : c'est exactement ce que fait un bon arbitre vidéo."
          ]
        }
      },
      {
        id: "jeu", name: "Balle au pied",
        chapters: [
          { file: "foot.json", deck: "Football · Les gestes", name: "Les gestes" },
          { file: "foot.json", deck: "Football · Les postes", name: "Les postes" },
          { file: "foot.json", deck: "Football · La tactique", name: "La tactique" }
        ],
        mission: {
          name: "Cent touches de balle",
          time: "30 minutes, trois fois dans la semaine",
          need: "Un ballon, un mur solide ou un partenaire, quatre objets pour faire des plots, des chaussures de sport",
          goal: "Devenir ami avec le ballon, un peu plus à chaque fois.",
          steps: [
            { text: "Échauffe-toi cinq minutes : trot, pas chassés, talons-fesses, petits sauts." },
            { text: "Vingt passes contre le mur de l'intérieur du pied, dix de chaque côté. Combien reviennent droit sur toi ?" },
            { text: "Vingt contrôles : arrête le ballon, puis oriente-le à droite ou à gauche dès la première touche." },
            { text: "Pose quatre plots en ligne et slalome, d'abord en marchant, puis en trottinant." },
            { text: "Jongle : note ton record. Laisse rebondir entre deux touches si tu débutes." },
            { text: "À deux contre un, ou avec trois amis, jouez à garder le ballon en faisant des triangles." },
            { text: "Finis par cinq tirs du mauvais pied. Ris, puis recommence." }
          ],
          notes: [
            "Le ballon part de travers ? Regarde ton pied d'appui : il doit pointer vers la cible.",
            "Le ballon rebondit loin de toi au contrôle ? Recule un peu le pied au moment où il arrive, comme si tu attrapais un œuf.",
            "Pour jongler, garde la cheville ferme et frappe le ballon quand il est bas, à hauteur du genou.",
            "Pas de têtes répétées à l'entraînement, surtout si tu es jeune. Et loin des fenêtres, pour tout le reste."
          ]
        }
      },
      {
        id: "tournois", name: "Les grandes compétitions",
        chapters: [
          { file: "foot.json", deck: "Football · La Coupe du monde", name: "La Coupe du monde" },
          { file: "foot.json", deck: "Football · Les clubs d'Europe", name: "Les clubs d'Europe" },
          { file: "foot.json", deck: "Football · Le foot en France", name: "Le foot en France" }
        ],
        mission: {
          name: "Ta Coupe du monde sur une table",
          time: "un après-midi",
          need: "Quatre à huit joueurs, une table, une boulette de papier ou un bouchon, des livres pour les buts, une grande feuille",
          goal: "Organiser une vraie phase de groupes, avec un classement juste, puis une finale.",
          steps: [
            { text: "Chacun choisit un pays, et dessine son drapeau." },
            { text: "Fixe la règle du jeu : on pousse la boulette d'une pichenette, chacun son tour, trois minutes par match." },
            { text: "Dessine un tableau : joués, gagnés, nuls, perdus, buts pour, buts contre, différence, points." },
            { text: "Dans un groupe de quatre, chacun rencontre les trois autres. Combien de matchs faut-il jouer ?" },
            { text: "Mets le classement à jour après chaque match, à voix haute." },
            { text: "Les deux premiers vont en finale. En cas d'égalité : prolongation d'une minute, puis tirs au but." },
            { text: "Remets la coupe, chante l'hymne du vainqueur, et serre la main de tout le monde." }
          ],
          notes: [
            "Un groupe de quatre, c'est six matchs. À huit joueurs, fais deux groupes, puis des demi-finales.",
            "Victoire 3 points, nul 1 point, défaite 0. À égalité de points, regarde la différence de buts, puis les buts marqués.",
            "Exemple : 5 buts marqués et 3 encaissés, ça donne +2.",
            "Fais jouer les deux derniers matchs en même temps, si tu peux : c'est comme ça qu'on évite les petits arrangements."
          ]
        }
      },
      {
        id: "clubs", name: "Les grands clubs",
        chapters: [
          { file: "foot.json", deck: "Football · Clubs d'Espagne et d'Italie", name: "Clubs d'Espagne et d'Italie" },
          { file: "foot.json", deck: "Football · Clubs d'Angleterre et d'Allemagne", name: "Clubs d'Angleterre et d'Allemagne" },
          { file: "foot.json", deck: "Football · Clubs de France et d'ailleurs", name: "Clubs de France et d'ailleurs" }
        ],
        mission: {
          name: "Fonde ton club",
          time: "une heure",
          need: "Une grande feuille, des crayons de couleur, et des amis ou ta famille pour voter",
          goal: "Inventer un club qui a une vraie histoire, comme les grands.",
          steps: [
            { text: "Trouve où il naît : une cour d'école, une boulangerie, une cage d'escalier ? Qui sont les fondateurs ?" },
            { text: "Choisis son nom. Il peut venir d'une ville, d'un héros, d'un métier ou d'une erreur." },
            { text: "Choisis deux couleurs, et invente la raison. Regarde par la fenêtre, comme Boca regardait les bateaux." },
            { text: "Dessine l'écusson : une forme, un symbole, une date. Assez simple pour être refait de mémoire par un enfant de six ans." },
            { text: "Écris la devise, en cinq mots au plus." },
            { text: "Donne un surnom aux joueurs et un nom au stade, puis invente un rival. Pourquoi se chamaillent-ils ?" },
            { text: "Présente ton club en deux minutes. Les autres devinent ce qui est inspiré d'un vrai club, et votent pour la meilleure devise." }
          ],
          notes: [
            "En panne d'idée ? Pense à la Juventus et à ses maillots anglais, à Saint-Étienne et à ses épiciers, à Arsenal et à ses canons.",
            "Un bon écusson se reconnaît de loin et en noir et blanc. Trois éléments, c'est déjà beaucoup.",
            "Une bonne devise parle de ce qu'on fait, pas de ce qu'on gagne. « Droit au but » marche mieux que « Toujours premiers ».",
            "Le rival idéal est tout près, il te ressemble beaucoup, et tu ne l'avoueras jamais."
          ]
        }
      },
      {
        id: "circuit", name: "Le club et les coulisses",
        chapters: [
          { file: "foot.json", deck: "Football · Jouer en club", name: "Jouer en club" },
          { file: "foot.json", deck: "Football · Les coulisses", name: "Les coulisses" },
          { file: "foot.json", deck: "Football · Les autres foots", name: "Les autres foots" }
        ],
        mission: {
          name: "Un dimanche au stade du coin",
          time: "deux heures",
          need: "Un match amateur près de chez toi, de quoi te couvrir, et un peu de monnaie pour la buvette",
          goal: "Voir le foot de tout près, là où l'on entend les joueurs respirer.",
          steps: [
            { text: "Trouve un match de club dans ta ville ce week-end : l'affiche est souvent au stade, ou sur le site du club." },
            { text: "Arrive vingt minutes avant, et regarde l'échauffement. Qui parle ? Qui rit ?" },
            { text: "Choisis un poste, par exemple le milieu défensif, et suis ce joueur pendant dix minutes." },
            { text: "Écoute : que crient les joueurs entre eux ? Note trois mots." },
            { text: "Regarde l'arbitre. Il est peut-être seul, sans vidéo. Aurais-tu fait mieux ?" },
            { text: "À la mi-temps, parle avec un bénévole de la buvette ou du bord du terrain. Que fait-il pour le club ?" },
            { text: "En partant, demande comment on s'inscrit, pour jouer, arbitrer ou aider." }
          ],
          notes: [
            "Les cris utiles : « seul ! » (tu as le temps), « ça vient ! » (attention, derrière toi), « une-deux ! » (redonne-la-moi), « monte ! » (la défense avance).",
            "Un club amateur tient grâce à ses bénévoles : laver les maillots, tracer les lignes, conduire les jeunes, faire les crêpes.",
            "La plupart des matchs amateurs sont gratuits, ou presque.",
            "Les inscriptions se font surtout de juin à septembre, mais un club répond toujours à une question polie."
          ]
        }
      },
      {
        id: "hier", name: "Les légendes d'hier",
        chapters: [
          { file: "foot.json", deck: "Football · La naissance du foot", name: "La naissance du foot" },
          { file: "foot.json", deck: "Football · Les premières Coupes du monde", name: "Les premières Coupes du monde" },
          { file: "foot.json", deck: "Football · De Pelé à Maradona", name: "De Pelé à Maradona" }
        ],
        mission: {
          name: "Le musée de la famille",
          time: "une heure",
          need: "Quelqu'un de plus âgé que toi, de quoi noter, et de bonnes oreilles",
          goal: "Recueillir un souvenir de foot avant qu'il ne se perde.",
          steps: [
            { text: "Choisis quelqu'un qui a connu le foot d'avant : un grand-parent, un voisin, une tante." },
            { text: "Prépare cinq questions. La meilleure : « Où étais-tu, ce soir-là ? »" },
            { text: "Demande son premier souvenir de match, puis son plus beau, puis le plus triste." },
            { text: "Demande ce qui a changé : les stades, les maillots, la télévision, les filles sur le terrain." },
            { text: "Cherche ensemble les images de ce match. Le souvenir était-il exact ?" },
            { text: "Écris l'histoire en dix lignes, avec ses mots à lui ou à elle." },
            { text: "Lis-la-lui. Puis range-la quelque part où quelqu'un la retrouvera." }
          ],
          notes: [
            "Si la personne dit « je n'y connais rien », demande plutôt où elle était le 12 juillet 1998. Tout le monde a une réponse.",
            "Quelques soirs qui font parler : Séville en 1982, Marseille en 1993, la finale 1998, celle de 2006, celle de 2018.",
            "Un souvenir se trompe souvent sur les détails, et rarement sur l'émotion. Garde les deux.",
            "Laisse des silences : c'est souvent après un silence que vient la meilleure phrase."
          ]
        }
      },
      {
        id: "aujourdhui", name: "Les stars modernes",
        chapters: [
          { file: "foot.json", deck: "Football · Ronaldo et les artistes", name: "Ronaldo et les artistes" },
          { file: "foot.json", deck: "Football · Messi et Ronaldo", name: "Messi et Ronaldo" },
          { file: "foot.json", deck: "Football · Les étoiles d'aujourd'hui", name: "Les étoiles d'aujourd'hui" }
        ],
        mission: {
          name: "Dix minutes sans regarder le ballon",
          time: "un match",
          need: "Un match à l'écran ou au stade, une feuille et un crayon",
          goal: "Voir ce que les caméras ne montrent pas : ce que fait une star quand elle n'a pas la balle.",
          steps: [
            { text: "Choisis un joueur ou une joueuse que tu admires." },
            { text: "Dessine un petit terrain sur ta feuille." },
            { text: "Pendant dix minutes, ne regarde que cette personne, même si le ballon est ailleurs." },
            { text: "Toutes les minutes, fais une croix sur ton terrain, là où elle se trouve." },
            { text: "Compte combien de fois elle tourne la tête pour regarder autour d'elle." },
            { text: "Que fait-elle quand son équipe perd le ballon ? Elle court, elle marche, elle râle ?" },
            { text: "Regarde tes croix, et explique à quelqu'un ce que tu as compris." }
          ],
          notes: [
            "Au stade, c'est plus facile : à la télévision, le joueur sort souvent de l'image. Choisis alors un milieu de terrain.",
            "Les meilleurs milieux regardent autour d'eux plusieurs fois avant de recevoir le ballon. Ils savent déjà quoi en faire.",
            "Sur tout un match, un joueur n'a le ballon qu'une à trois minutes. Le reste du temps, il se place.",
            "Si toutes tes croix sont au même endroit, ce n'est pas forcément de la paresse : il fixe peut-être un défenseur."
          ]
        }
      },
      {
        id: "championnes", name: "Les championnes",
        chapters: [
          { file: "foot.json", deck: "Football · Elles ont forcé la porte", name: "Elles ont forcé la porte" },
          { file: "foot.json", deck: "Football · Les reines du ballon", name: "Les reines du ballon" },
          { file: "foot.json", deck: "Football · Les championnes d'aujourd'hui", name: "Les championnes d'aujourd'hui" }
        ],
        mission: {
          name: "Un match de championnes",
          time: "deux heures",
          need: "Un match de femmes, au stade, à la télévision ou en vidéo, et une feuille",
          goal: "Regarder un match entier, choisir ta joueuse, et la faire connaître autour de toi.",
          steps: [
            { text: "Cherche le prochain match de la Première Ligue féminine, des Bleues ou de la Ligue des champions." },
            { text: "Avant le coup d'envoi, trouve le nom de trois joueuses, leur poste et leur pays." },
            { text: "Pendant le match, note la plus belle passe, le plus beau geste défensif et le plus bel arrêt." },
            { text: "Choisis ta joueuse du match, et trouve deux raisons." },
            { text: "Cherche son histoire : où a-t-elle commencé ? Avec qui ? Contre quel avis ?" },
            { text: "Fais son affiche : un nom, un dessin, une phrase qui donne envie." },
            { text: "Accroche-la quelque part où des gens passent." }
          ],
          notes: [
            "Regarde le match pour lui-même, sans le comparer. On ne compare pas non plus un match de 1970 avec un match d'aujourd'hui.",
            "Les places pour les matchs féminins sont souvent bon marché, et les joueuses prennent du temps pour les enfants.",
            "Dans beaucoup d'histoires, tu trouveras la même phrase : « J'étais la seule fille de l'équipe. »",
            "Prochain grand rendez-vous : la Coupe du monde au Brésil, à l'été 2027."
          ]
        }
      },
      {
        id: "bleus", name: "Les Français",
        chapters: [
          { file: "foot.json", deck: "Football · De Kopa à Platini", name: "De Kopa à Platini" },
          { file: "foot.json", deck: "Football · De 1998 à Zidane sélectionneur", name: "De 1998 à Zidane sélectionneur" },
          { file: "foot.json", deck: "Football · Les Françaises", name: "Les Françaises" }
        ],
        mission: {
          name: "Le onze de France de tous les temps",
          time: "45 minutes",
          need: "Une grande feuille, un crayon, et si possible quelqu'un de très sûr de lui",
          goal: "Composer la meilleure équipe, avec des femmes et des hommes de toutes les époques, et la défendre.",
          steps: [
            { text: "Dessine un terrain et choisis ton dessin tactique : 4-3-3, 4-4-2 ou un autre." },
            { text: "Place ton gardien ou ta gardienne, puis ta défense." },
            { text: "Place ton milieu. Qui récupère ? Qui invente ? Il faut les deux." },
            { text: "Place ton attaque. Attention : trois buteurs qui veulent le même ballon, ça fait des histoires." },
            { text: "Il te faut au moins trois joueuses, et au moins trois époques différentes." },
            { text: "Choisis ton capitaine et ton sélectionneur." },
            { text: "Présente ton équipe en deux minutes. L'autre a le droit de poser trois questions vaches." }
          ],
          notes: [
            "Une équipe possible, en 4-3-3 : Barthez ; Thuram, Renard, Blanc, Karchaoui ; Kanté, Platini, Zidane ; Le Sommer, Fontaine, Mbappé.",
            "Compte bien : quatre, trois, trois, et le gardien. Onze.",
            "Question vache classique : « Et qui défend, dans ton équipe ? » Prépare ta réponse.",
            "Il manquera toujours quelqu'un. C'est le problème des pays qui ont eu de la chance."
          ]
        }
      },
      {
        id: "tribune", name: "Briller en tribune",
        chapters: [
          { file: "foot.json", deck: "Football · Parler comme un commentateur", name: "Parler comme un commentateur" },
          { file: "foot.json", deck: "Football · Les histoires à raconter", name: "Les histoires à raconter" },
          { file: "foot.json", deck: "Football · L'esprit du jeu", name: "L'esprit du jeu" }
        ],
        mission: {
          name: "Le match du dimanche",
          time: "un après-midi",
          need: "Un ballon, un bout de terrain, au moins six personnes de tous les âges, et quelqu'un pour commenter",
          goal: "Organiser un vrai match, sans arbitre, où tout le monde s'amuse. Même le plus petit. Même mamie.",
          steps: [
            { text: "Trace le terrain avec des sacs ou des pulls, et fais des équipes équilibrées, pas des équipes de copains." },
            { text: "Fixe trois règles simples ensemble : la taille des buts, les touches, le nombre de minutes." },
            { text: "Pas d'arbitre : celui qui fait la faute le dit lui-même. Comme Klose." },
            { text: "Nomme un commentateur au bord du terrain. Il doit placer lucarne, caviar, petit pont et mouiller le maillot." },
            { text: "À la pause, mélange les équipes si le score est trop large." },
            { text: "À la fin, tout le monde se serre la main, et chacun dit le plus beau geste d'un adversaire." },
            { text: "Au goûter, raconte une histoire : le chien de 1962, la boîte à chaussures ou les 149 buts." }
          ],
          notes: [
            "Pour équilibrer, une petite règle suffit : les plus forts ne tirent que du mauvais pied, ou il faut trois passes avant de marquer.",
            "Une dispute ? On rejoue l'action. C'est plus rapide qu'une réunion.",
            "Avec des petits ou des personnes âgées, joue au foot en marchant : interdit de courir, et tout le monde rit.",
            "Tu as fini le parcours. Tu en sais maintenant plus que bien des gens qui crient devant leur télévision. Reste modeste."
          ]
        }
      }
    ]
  },

  vin: {
    name: "Le vin",
    ordered: true,
    adult: true,
    intro: "Je suis adulte, je débute et je découvre le vin.",
    title: "La route des Vins",
    of: "des Vins",
    summary: "De zéro à héros : fabrication, cépages, régions de France, vins du monde, et de quoi briller à table. Réservé aux adultes.",
    exam: { name: "Défi", when: "Quand tu te sens prêt" },
    subjects: [
      {
        id: "fabrication", name: "Du raisin au verre",
        chapters: [
          { file: "vin.json", deck: "Vin · Le raisin et la vigne", name: "Le raisin et la vigne" },
          { file: "vin.json", deck: "Vin · Rouge, blanc, rosé", name: "Rouge, blanc, rosé" },
          { file: "vin.json", deck: "Vin · Bulles, sucre et tonneaux", name: "Bulles, sucre et tonneaux" }
        ],
        mission: {
          name: "Entraîner son palais, sans une goutte de vin",
          time: "20 minutes",
          need: "Deux sachets de thé noir, un citron, du sucre, de l'eau et un morceau de fromage",
          goal: "Reconnaître les tanins, l'acidité et le sucre : les trois sensations qui servent à parler de n'importe quel vin.",
          steps: [
            { text: "Fais infuser un sachet de thé noir deux minutes, et l'autre dix minutes. Ne sucre pas, et laisse tiédir." },
            { text: "Goûte le premier, puis le second. Passe la langue sur tes gencives : qu'est-ce qui a changé ?" },
            { text: "Presse un peu de citron dans un verre d'eau. Goûte, avale, et attends quelques secondes. Que fait ta bouche ?" },
            { text: "Ajoute deux cuillères de sucre dans cette eau citronnée et goûte de nouveau. L'acidité a-t-elle disparu ?" },
            { text: "Mange un morceau de fromage, puis reprends une gorgée du thé très infusé. Est-il aussi rude qu'avant ?" },
            { text: "Ferme les yeux et fais-toi présenter trois odeurs de la cuisine : une épice, un fruit, une herbe. Essaie de les nommer." },
            { text: "Pour finir, décris le thé fort en une phrase, avec les mots du vin." }
          ],
          notes: [
            "Le thé très infusé assèche et accroche : ce sont ses tanins, les mêmes que dans un vin rouge jeune.",
            "Le citron fait saliver : c'est l'acidité. Dans un vin, on dira qu'il est frais ou vif.",
            "Avec le sucre, l'acidité est toujours là, mais elle se fait oublier. C'est tout le secret d'un bon vin doux.",
            "Le fromage adoucit le thé : ses protéines et son gras occupent les tanins. C'est pour ça qu'un rouge puissant aime la viande.",
            "Nommer une odeur les yeux fermés est très difficile, même pour du thym. C'est normal : le nez s'entraîne."
          ]
        }
      },
      {
        id: "cepages", name: "Les cépages",
        chapters: [
          { file: "vin.json", deck: "Vin · Les cépages rouges", name: "Les rouges" },
          { file: "vin.json", deck: "Vin · Les cépages blancs", name: "Les blancs" }
        ],
        mission: {
          name: "Le duel des blancs",
          time: "45 minutes",
          need: "Un sauvignon (touraine ou sancerre), un chardonnay sans bois (mâcon ou petit chablis), deux verres chacun, et un bol pour recracher",
          goal: "Sentir par toi-même la différence entre deux cépages, puis les reconnaître à l'aveugle.",
          steps: [
            { text: "Mets les deux bouteilles au frais deux heures avant. Sors-les un quart d'heure avant de goûter." },
            { text: "Sers un fond de chaque vin, trois ou quatre gorgées pas plus, dans deux verres différents. Garde les étiquettes sous les yeux." },
            { text: "Sens les deux sans faire tourner, puis en faisant tourner. Lequel parle le plus fort ?" },
            { text: "Goûte le sauvignon, puis le chardonnay. Note un fruit et une sensation pour chacun." },
            { text: "Demande à quelqu'un de mélanger les verres pendant que tu fermes les yeux. Sens-les et désigne le sauvignon." },
            { text: "Goûte pour vérifier, puis regarde. Échangez les rôles." }
          ],
          notes: [
            "Le sauvignon sent en général le plus fort : pamplemousse, buis, herbe coupée.",
            "Le chardonnay sans bois est plus discret : pomme, citron, fleur blanche. Il paraît souvent plus rond.",
            "Pas sûr de toi ? Cherche d'abord lequel sent le végétal. C'est presque toujours le sauvignon.",
            "Tu peux recracher dans le bol : on goûte mieux, et personne ne se moque. Les bouteilles rebouchées se gardent quelques jours au frais."
          ]
        }
      },
      {
        id: "france", name: "La France des vins",
        chapters: [
          { file: "vin.json", deck: "Vin · La carte et l'étiquette", name: "La carte et l'étiquette" },
          { file: "vin.json", deck: "Vin · Bordeaux", name: "Bordeaux" },
          { file: "vin.json", deck: "Vin · Bourgogne et Beaujolais", name: "Bourgogne et Beaujolais" },
          { file: "vin.json", deck: "Vin · Champagne, Alsace et Loire", name: "Champagne, Alsace et Loire" },
          { file: "vin.json", deck: "Vin · Rhône, Provence et Sud", name: "Rhône, Provence et Sud" }
        ],
        mission: {
          name: "Chez le caviste",
          time: "une demi-heure",
          need: "Un caviste près de chez toi, et un budget que tu fixes avant d'entrer",
          goal: "Lire les étiquettes tout seul, puis demander conseil comme un habitué.",
          steps: [
            { text: "Avant de parler à qui que ce soit, fais le tour. Repère les régions à la seule forme des bouteilles." },
            { text: "Choisis cinq étiquettes de régions différentes. Pour chacune, dis dans ta tête la région et le cépage probable." },
            { text: "Cherche une AOC, une IGP et un Vin de France." },
            { text: "Va voir le caviste avec trois informations : ton budget, ce que tu vas manger, et ce que tu aimes. Par exemple : « Je cherche un rouge souple à moins de 15 euros, pour un poulet rôti. »" },
            { text: "Pose une question en plus : « Quel cépage est-ce ? » ou « Qui est le producteur ? »" },
            { text: "À la maison, lis l'étiquette à voix haute et explique chaque mot à quelqu'un." }
          ],
          notes: [
            "Épaules carrées : style bordelais. Épaules tombantes : Bourgogne, mais aussi Rhône, Loire et Beaujolais. Flûte : Alsace.",
            "Les grands couples : chablis et chardonnay, sancerre et sauvignon, chinon et cabernet franc, morgon et gamay, cornas et syrah, bandol et mourvèdre.",
            "Donner son budget n'a rien de gênant : c'est ce qui aide le plus le caviste.",
            "Pour un poulet rôti, il te proposera sans doute un beaujolais, un chinon ou un pinot noir. S'il explique pourquoi, tu as trouvé ton caviste."
          ]
        }
      },
      {
        id: "monde", name: "Les vins du monde",
        chapters: [
          { file: "vin.json", deck: "Vin · Italie et Espagne", name: "Italie et Espagne" },
          { file: "vin.json", deck: "Vin · Le reste de l'Europe", name: "Le reste de l'Europe" },
          { file: "vin.json", deck: "Vin · Le Nouveau Monde", name: "Le Nouveau Monde" }
        ],
        mission: {
          name: "Un raisin, deux pays",
          time: "une heure, avec un repas",
          need: "Deux bouteilles du même cépage, deux ou trois amis, et un plat qui va avec",
          goal: "Goûter ce que le climat change, quand le raisin reste le même.",
          steps: [
            { text: "Choisis ton match : malbec (Cahors contre Argentine), syrah (Crozes-Hermitage contre Australie) ou sauvignon (Sancerre contre Nouvelle-Zélande)." },
            { text: "Avant d'ouvrir, fais tes pronostics : lequel sera le plus fort en alcool ? Le plus frais ? Vérifie le degré sur les étiquettes." },
            { text: "Compare les couleurs au-dessus d'une feuille blanche." },
            { text: "Goûte d'abord le français, puis l'autre. Lequel a le fruit le plus mûr ? Lequel fait le plus saliver ?" },
            { text: "Recommence avec le plat. Ton préféré a-t-il changé ?" },
            { text: "Chacun vote, puis explique son choix en une phrase, sans dire « il est bon »." }
          ],
          notes: [
            "En général, le vin du pays le plus chaud est plus fort en alcool, plus rond, et son fruit fait penser à la confiture.",
            "Celui du climat le plus frais paraît plus tendu, moins fruité, et gagne souvent à table.",
            "Le résultat peut te contredire : le millésime et le producteur comptent autant que le pays.",
            "Un verre de chaque suffit pour comparer. Et personne ne reprend le volant."
          ]
        }
      },
      {
        id: "table", name: "Briller à table",
        chapters: [
          { file: "vin.json", deck: "Vin · Goûter et en parler", name: "Goûter et en parler" },
          { file: "vin.json", deck: "Vin · Servir et accorder", name: "Servir et accorder" },
          { file: "vin.json", deck: "Vin · Les histoires à raconter", name: "Les histoires à raconter" }
        ],
        mission: {
          name: "La soirée à l'aveugle",
          time: "une soirée",
          need: "Trois bouteilles de régions différentes, trois grandes chaussettes propres, quatre à six amis, et de l'eau",
          goal: "Animer ta propre dégustation. C'est toi l'expert, ce soir.",
          steps: [
            { text: "Choisis trois vins bien différents : par exemple un sauvignon de Loire, un beaujolais et un madiran." },
            { text: "Glisse chaque bouteille dans une chaussette, numérote-les, et retire les capsules : elles trahissent tout." },
            { text: "Mets les vins à la bonne température. Dans quel ordre vas-tu les servir ?" },
            { text: "Sers de petites quantités. Pour chaque vin, guide tes amis : l'œil, le nez, la bouche. Une phrase par personne." },
            { text: "Propose trois réponses possibles pour chaque chaussette, et fais voter." },
            { text: "Pendant qu'on hésite, raconte une histoire : le Jugement de Paris, la Veuve Clicquot ou les soucoupes volantes de Châteauneuf." },
            { text: "Retire les chaussettes une par une. Celui qui a le plus de bonnes réponses choisit la bouteille de la prochaine fois." }
          ],
          notes: [
            "L'ordre : le sauvignon (8 à 10 °C), le beaujolais (12 à 14 °C), puis le madiran (16 à 18 °C). Du plus léger au plus puissant.",
            "Trois bouteilles pour six personnes, c'est bien assez : il doit en rester. Prévois de l'eau, du pain, et un vrai repas.",
            "Prévois aussi quelque chose de bon pour ceux qui ne boivent pas, et de quoi rentrer sans conduire.",
            "Si tu te trompes devant tout le monde, souris : les plus grands sommeliers se trompent à l'aveugle. C'est même ce qui rend le jeu amusant."
          ]
        }
      }
    ]
  }
};

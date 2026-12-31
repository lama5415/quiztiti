/* QuizTiti — les parcours : quels paquets apprendre, dans quel ordre, et pour quand.
   Chaque chapitre désigne un paquet par son nom dans un fichier du dossier exemples/.
   school : parcours scolaire. Tant qu'un profil en suit un, lui seul valide la journée.
   of : la fin du nom du parcours quand le thème en donne le début (voir themes.js).
   ordered : les chapitres s'ouvrent un par un, dans l'ordre ; sinon, on suit la tournée.
   intro : comment l'élève se présente à une IA (voir aiPrompt dans app.js). */

window.PATHS = {
  brevet: {
    name: "Brevet 2027",
    school: true,
    intro: "Je suis en 3e et je prépare le brevet.",
    title: "La rue du Brevet",
    of: "du Brevet",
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
  }
};

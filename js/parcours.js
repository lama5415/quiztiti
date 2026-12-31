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

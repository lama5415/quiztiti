# 🐒 QuizTiti

Une petite application web pour apprendre à partir de fiches question/réponse (dans l'esprit d'Anki, avec **révision espacée** optionnelle) et de **jeux d'énigmes à indices progressifs**. Titi le ouistiti et Chouquette la chouette y tiennent compagnie aux collégiens : une **séance du jour** de dix questions, une **série** à ne pas casser, et des **parcours** pour la 6e, la 5e, la 4e et le brevet (3e). D'autres parcours sont là pour le plaisir : l'informatique, la philosophie, les biais cognitifs, le vietnamien, le tennis, le foot et, pour les adultes, le vin.

100 % statique : pas de compte, et pas de serveur (sauf un service public de mise en relation pour le Titi-tac à plusieurs, et un petit service facultatif pour les rappels). Vos paquets sont enregistrés dans le navigateur (localStorage) et peuvent être **exportés/importés en JSON** pour être partagés ou sauvegardés. L'application est aussi une **PWA installable** (« Ajouter à l'écran d'accueil »), qui fonctionne hors-ligne.

## Fonctionnalités

- **Séance du jour** : dix questions. Dans un parcours, l'élève choisit une matière et un chapitre, ou suit le conseil de Titi : la séance porte surtout sur ce chapitre, avec jusqu'à trois révisions d'ailleurs. La séance « en vrac », ou toute séance sans parcours, mélange les matières. Une question ratée est reposée en fin de séance et revient le lendemain. Contrairement aux modes Quiz et Titi-tac, la séance fait progresser les boîtes Leitner.
- **Sans filet** : pendant la séance, une fiche déjà sue (boîte 3 et plus) revient sans les choix, et l'élève écrit la réponse. Les majuscules, les accents et l'article ne comptent pas, sauf si l'élève écrit exactement l'une des mauvaises réponses de la fiche (« cà » pour « cá », en vietnamien) ; à une ou deux lettres près, ou sans l'unité, il a une deuxième chance. Si l'appli ne sait pas juger une réponse, elle l'affiche à côté de la bonne et c'est l'élève qui tranche. Seules les fiches qui ont un champ `accept` sont concernées, environ 400 dans les matières scolaires et 144 dans le parcours de vietnamien (voir [Format d'export](#format-dexport) et [`js/saisie.js`](js/saisie.js)).
- **Coup de pouce** : une fiche réussie avec l'indice, ou après « Voir les choix », reste dans sa boîte au lieu de monter.
- **Tournée** : dans un parcours, chaque matière passe une fois par tournée, plus une séance en vrac. L'élève choisit l'ordre, mais ne peut pas en sauter une. Un chapitre entièrement parcouru se ferme tant que la matière en a d'autres à découvrir ; ensuite, jamais deux fois de suite le même. Une fois par tournée, « J'ai un contrôle bientôt » permet de reprendre n'importe quel chapitre. Tournée finie : une banane pour Titi.
- **Série et jokers** : chaque jour réussi allonge la série. Dans un parcours, seules les séances de la tournée et les épreuves comptent, et une fois la journée validée tout est libre. Sans parcours, dix réponses dans n'importe quel mode suffisent. Un joker sauve un jour manqué ; on en gagne un tous les sept jours d'affilée (deux au maximum). À 3, 7, 14, 30 et 60 jours, Titi reçoit un nouveau chapeau.
- **Parcours** : « Le chemin de la 6e », « L'avenue de la 5e », « Le quai de la 4e », « La rue du Brevet » (3e), « Le passage des Machines » (informatique), « L'allée des Philosophes », « L'impasse des Certitudes » (biais cognitifs), « La ruelle des Six Tons » (vietnamien), « Le boulevard des Champions » (tennis), « La place du Ballon rond » (foot) et « La route des Vins » (pour adultes), décrits dans [`js/parcours.js`](js/parcours.js). Un profil peut en suivre plusieurs à la fois : « + Ajouter un parcours », sur l'accueil, ou « Gérer mes parcours », dans l'onglet « Parcours ». Des onglets font passer de l'un à l'autre. « Arrêter » garde les progrès ; « Effacer les progrès » remet le parcours à zéro (fiches, notes, missions, pauses, lettres), sans toucher à la série ni aux autres parcours. S'il suit un parcours scolaire (`school`), seul celui-ci valide la journée. Une fiche est « sue » à partir de la boîte 3 : deux réussites sans aide, à quelques jours d'écart. Un chapitre « pas encore vu en classe » se met en pause pour trois semaines, puis Titi repose la question ; les pauses en cours sont listées en bas de l'onglet « Parcours ».
- **Thèmes** : en ajoutant un parcours, on choisit comment il montre les progrès. « Les réverbères » : un réverbère par jour réussi, un immeuble qui s'éclaire par chapitre. « La bananeraie du savoir » : un arrosage par jour, un bananier qui pousse par chapitre. « La sagesse de Chouquette » : une étoile par jour, un œuf qui devient une chouette savante par chapitre, et c'est Chouquette qui parle. « La mauvaise foi de Titi » : un pari gagné contre lui par jour, une photo où il fait de moins en moins le malin par chapitre. Chaque parcours a le sien, qui se change à tout moment dans l'onglet « Parcours », sans toucher aux progrès. Le dessin d'un chapitre a cinq niveaux, selon la part de fiches sues, et ne recule jamais, même si une fiche est ratée ensuite ; la barre à côté montre le niveau réel. Voir [Ajouter un thème](#ajouter-un-thème).
- **Parcours par étapes** (`ordered`, comme l'informatique, la philosophie, les biais cognitifs, le vietnamien, le tennis, le foot et le vin) : pas de tournée, les chapitres s'ouvrent un par un, dans l'ordre. Quand toute une étape est découverte, une **mission** à faire en vrai attend l'élève, et un défi noté s'ouvre. La mission est accompagnée de conseils pour le parent (`parent`) ou, sinon, des réponses (`notes`).
- **Lettres** : un parcours par étapes peut raconter une histoire. Dans celui de philosophie, une lettre s'ouvre avec chaque chapitre, avant la première séance, et une dernière quand tout est découvert ; des indices permettent de deviner qui écrit. On les relit dans l'onglet « Parcours ». Les textes sont dans [`js/lettres.js`](js/lettres.js), rangés par parcours et par nom de paquet.
- **Parcours réservé aux adultes** (`adult`, comme le vin) : l'appli demande une confirmation avant de l'ajouter. Ses paquets ne sont pas dans la liste des paquets d'exemple, que tous les profils voient.
- **Créer un parcours** : dans l'onglet « Parcours », puis « Gérer mes parcours », on range ses paquets et les paquets fournis dans l'ordre voulu, en une ou plusieurs étapes. Le parcours suit les règles d'un parcours par étapes, avec un défi noté si l'étape a au moins cinq fiches en QCM, mais sans mission. Il est propre au profil (`progress.custom`) et contenu dans sa sauvegarde. « Envoyer » l'enregistre avec ses paquets, sans la progression, dans un fichier à ouvrir sur un autre appareil ou profil ; le rouvrir plus tard met le parcours à jour sans toucher aux progrès. Un paquet présent dans plusieurs parcours n'a qu'une progression. Les paquets d'énigmes ne peuvent pas en faire partie.
- **Explique-moi mieux** : après une réponse, chaque fiche des parcours fournis propose une explication plus longue (comprendre, un exemple ou un moyen de retenir, le piège). Elle marche hors-ligne. Les textes sont dans [`explications/`](explications/), un fichier par parcours, rangés par question : si l'on modifie la question d'une fiche, il faut la modifier aussi là-bas (voir [Corriger une fiche fournie](#corriger-une-fiche-fournie)).
- **Écouter** : après une réponse, les fiches du parcours de vietnamien ont un bouton qui lit le mot à voix haute. C'est la voix de l'appareil : rien n'est téléchargé ni envoyé par l'appli. Sans voix vietnamienne installée, le bouton n'apparaît pas ; on peut souvent en ajouter une dans les réglages de l'appareil.
- **Contenus écrits avec une IA** : la plupart des parcours, des fiches et des explications fournis le sont, et peuvent contenir des erreurs. L'appli le dit sans insister : une ligne dans le pied de page, une autre à la fin de « Explique-moi mieux », et le détail en bas de l'onglet « Profil ».
- **Demander à une IA** : ChatGPT, Gemini et Claude, éteints par défaut, s'allument un par un dans l'onglet « Profil », pour chaque profil. Pour un enfant, c'est à un parent de choisir ; Claude, réservé aux adultes, demande une confirmation. Après une réponse, un bouton par IA allumée l'ouvre avec un message prêt : la classe, la question, la réponse donnée et la bonne réponse, jamais le prénom. Le message est aussi copié, car Gemini n'accepte pas de question dans un lien.
- **Brevet blanc et grand défi** : une épreuve par matière, 20 questions en 20 minutes, une note sur 20 et la correction à la fin. Le brevet blanc est prévu du 8 au 12 mars 2027 ; on peut répéter avant. Ce sont des QCM : ils ne remplacent pas un sujet rédigé.
- **Bouton Retour** : celui du téléphone ou du navigateur revient à l'écran d'avant, et demande confirmation si une séance, une épreuve ou une partie est en cours (voir `track` dans [`js/app.js`](js/app.js) ; une nouvelle vue s'ajoute à `PLACES`).
- **Profils et sauvegarde** : plusieurs enfants peuvent partager un appareil, chacun avec ses paquets et sa série. Une sauvegarde complète permet de passer d'un appareil à l'autre (onglet « Profil »).
- **Paquets de fiches** : créez, renommez, supprimez des paquets ; ajoutez des fiches question/réponse. Chaque paquet a un **mode de révision** au choix : *libre* ou *espacée (Leitner)*.
- **Mode révision** : les fiches défilent dans un ordre aléatoire ; on voit la question, on révèle la réponse, on indique « je savais » ou « je ne savais pas ». En fin de session, un score et la possibilité de revoir uniquement les fiches ratées.
- **Mode quiz (QCM)** : les fiches qui ont des mauvaises réponses sont aussi proposées en questions à choix multiples, avec indice et explication facultatifs. En fin de quiz, un score et la possibilité de refaire les questions ratées. Le quiz ne modifie pas les boîtes Leitner.
- **Et après les dix questions ?** « Fini pour aujourd'hui » reste le bouton principal. Pour qui veut continuer, l'appli propose la suite utile : l'étape suivante de la tournée, avec le nombre d'étapes avant la banane, ou la lettre à ouvrir. Quand il n'y a plus rien à découvrir ni à revoir, Titi le dit et donne la date des prochaines fiches, au lieu de refaire tourner les mêmes.
- **Titi-tac du jour** : proposé une fois la journée validée, dès quatre fiches vues en séance. Dix questions au plus, tirées des fiches du jour, avec un record personnel.
- **Titi-tac** : le quiz contre la montre, disponible sur tous les paquets d'au moins deux fiches, énigmes comprises. Jusqu'à 20 questions chronométrées, quatre tuiles colorées (la banane, la casquette, le réverbère et la plume), plus de points quand on répond vite et un bonus de série. Les mauvaises réponses sont celles de la fiche ou, à défaut, des réponses d'autres fiches du paquet. Ne modifie pas les boîtes Leitner.
- **Titi-tac à plusieurs** : l'hôte ouvre une partie et partage un code ou un lien ; jusqu'à 30 joueurs répondent en même temps, chacun sur son appareil, sans avoir besoin du paquet. L'hôte peut jouer ou seulement animer. Un joueur déconnecté peut revenir et retrouve son score. Les appareils communiquent en direct (WebRTC) ; le serveur public gratuit de [PeerJS](https://peerjs.com) sert à les mettre en relation, et relaie les échanges chiffrés si la connexion directe échoue. Certains réseaux filtrés (école, entreprise) peuvent bloquer ce mode.
- **Révision espacée (Leitner)** : sur un paquet en mode Leitner, chaque fiche progresse dans 5 « boîtes ». Une fiche réussie réapparaît de plus en plus tard (**1, 2, 4, 8 puis 16 jours**) ; une fiche ratée retombe en boîte 1 et revient dès le lendemain. L'onglet « Fiches » affiche le nombre de fiches **à réviser aujourd'hui**, et le paquet montre la répartition dans les boîtes. La progression est sauvegardée et incluse dans l'export.
- **Rappels, même appli fermée** : dans l'onglet « Profil » ou en fin de séance, l'enfant choisit une heure (17, 18 ou 19 h). Si la séance n'est pas faite, Titi le prévient à cette heure, puis Chouquette une dernière fois à 20 h. Sur iPhone, l'appli doit être installée sur l'écran d'accueil. Voir [Le service de rappels](#le-service-de-rappels).
- **Mode énigmes** : chaque énigme est un mot (ou une expression) à deviner. Le 1ᵉʳ indice s'affiche ; une mauvaise réponse (ou un clic sur « Indice suivant ») révèle l'indice suivant, jusqu'à épuisement des indices, puis la réponse. Plus on trouve tôt, plus on marque de points (trouvé au 1ᵉʳ indice sur 5 = 5 points, au 5ᵉ = 1 point, réponse révélée = 0).
- **Export / import JSON** : un paquet seul ou tous les paquets d'un coup. Les réponses aux énigmes sont comparées sans tenir compte de la casse, des accents ni des tirets.
- **Paquets d'exemple** : depuis l'onglet « Fiches », ajoutez en un clic des paquets prêts à l'emploi — l'Odyssée, des énigmes en anglais (3 niveaux), la thermodynamique, une cheatsheet vi/vim complète, les commandes Linux (débutant et avancé, avec quiz), Git (débutant et confirmé), des carnets de révision collège (maths, français, histoire-géo et sciences de la 6e à la 3e, avec quiz et découpés en paquets par thème), et des carnets de langues (premières phrases et grammaire anglaises, verbes irréguliers anglais, verbes forts allemands, dire l'heure en anglais et en allemand avec quiz). Les fichiers sont dans le dossier [`exemples/`](exemples/).

## Format d'export

```json
{
  "format": "quiztiti-deck",
  "version": 1,
  "decks": [
    {
      "name": "Mon paquet",
      "description": "Optionnel",
      "srsMode": "none",
      "cards": [
        { "type": "classic", "question": "Capitale de l'Australie ?", "answer": "Canberra" },
        {
          "type": "classic",
          "question": "En quelle année a lieu la bataille de Verdun ?",
          "answer": "1916",
          "wrong": ["1914", "1917", "1918"],
          "accept": ["en février 1916"],
          "hint": "La même année que la Somme.",
          "explanation": "Elle dure de février à décembre 1916."
        },
        {
          "type": "riddle",
          "answer": "Volcan",
          "clues": ["Indice 1", "Indice 2", "Indice 3", "Indice 4", "Indice 5"]
        }
      ]
    }
  ]
}
```

Sur une fiche classique, `wrong` (mauvaises réponses), `hint` (indice) et `explanation` (explication) sont facultatifs. Une fiche avec au moins une mauvaise réponse apparaît dans le mode quiz ; la bonne réponse reste dans `answer`.

`accept`, facultatif aussi, dit que la réponse peut s'écrire sans voir les choix (voir « Sans filet ») et liste les autres réponses acceptées. Mettez `[]` s'il n'y en a pas. À réserver aux réponses courtes, et aux questions qui se comprennent seules : pas à « Lequel de ces… ».

`say`, facultatif, ajoute le bouton « Écouter » après la réponse : `"say": { "lang": "vi", "text": "cảm ơn" }`. `lang` est le code de la langue sur deux lettres.

`srsMode` vaut `"none"` (révision libre, par défaut) ou `"leitner"` (révision espacée). Pour un paquet Leitner, chaque fiche classique peut porter un objet `"srs": { "box": 1, "due": "2026-07-19" }` qui mémorise sa boîte et sa date de prochaine révision (et `n`, le nombre de révisions déjà faites) ; à l'import, une fiche sans cet objet démarre en boîte 1.

Vous pouvez donc aussi préparer des paquets « à la main » (ou avec un script) et les importer dans l'application.

## Corriger une fiche fournie

Corrigez la fiche dans [`exemples/`](exemples/) et publiez : pas besoin de changer le numéro de version. Ceux qui ont déjà le parcours (fourni ou créé dans l'appli) reçoivent la correction à leur prochain passage par l'accueil, sans perdre leurs progrès.

- **Pour corriger la question elle-même**, gardez l'ancienne dans `was` : `"question": "Nouvelle question ?", "was": "Ancienne question ?"` (ou une liste, s'il y en a eu plusieurs). Sans elle, l'appli ne reconnaît pas la fiche. Changez aussi la question dans [`explications/`](explications/), et cette fois le numéro de version.
- **Une fiche modifiée par le joueur n'est jamais remplacée.** Pour le savoir, l'appli garde sur chaque fiche l'empreinte (`sig`) du contenu fourni par le site, et la compare au contenu actuel.
- **Pour ajouter une fiche à un paquet existant**, donnez-lui le numéro de la version qui la publie : `"since": 25`. Ceux qui ont déjà le parcours la reçoivent une seule fois, à la fin du paquet : s'ils la suppriment, elle ne revient pas. Sans `since`, elle n'arrive que chez les nouveaux. Un nouveau chapitre s'ajoute dans [`js/parcours.js`](js/parcours.js) ; son paquet se télécharge quand on l'ouvre.
- **Des mauvaises réponses aussi longues que la bonne** : si la bonne est toujours la plus longue, on la devine sans rien savoir.
- Une fiche retirée d'un paquet reste chez ceux qui l'ont déjà. Les paquets d'exemple hors parcours ne sont pas mis à jour non plus.

## Ajouter un thème

Un thème est une entrée de `THEMES`, dans [`js/themes.js`](js/themes.js) : le dessin d'un jour (réussi, à faire, sauvé par un joker), celui d'un chapitre (niveaux 0 à 4), un décor, et les textes (ceux qui manquent sont repris du ton habituel de Titi). `host` désigne la mascotte qui parle. Un thème ne connaît ni les matières ni les chapitres, et marche donc avec tous les parcours, même créés dans l'appli. Il apparaît tout seul dans le choix du thème, et ses répliques servent aussi aux rappels.

## Publier une nouvelle version

Les fichiers de l'application, explications comprises, sont mis en cache pour marcher hors-ligne. Après une modification, augmentez le numéro de version à deux endroits : `CACHE` et les `?v=` dans [`sw.js`](sw.js), et les `?v=` dans [`index.html`](index.html).

La police [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) (licence OFL) est servie avec le site, dans `css/fonts/`. Les lettres vietnamiennes sont dans un fichier à part, chargé seulement quand il y en a à l'écran.

## Le service de rappels

Un site statique ne peut pas envoyer de notification quand il est fermé. Un petit service, [`rappels/worker.js`](rappels/worker.js), tourne donc sur Cloudflare Workers (offre gratuite) et réveille les appareils à l'heure choisie. La notification part vide : c'est l'appli, sur l'appareil, qui choisit le message ([`js/rappels.js`](js/rappels.js)). Le service ne garde que l'adresse de notification de l'appareil, l'heure, le fuseau horaire et le dernier jour fait ; ni prénom, ni résultats.

Pour l'installer ailleurs : créer un espace KV, reporter son identifiant dans [`rappels/wrangler.toml`](rappels/wrangler.toml), adapter `SITE` dans `worker.js`, lancer `npx wrangler deploy` dans `rappels/`, puis reporter l'adresse obtenue dans `REMINDER_URL` ([`js/app.js`](js/app.js)). Les clés de signature se créent toutes seules à la première demande et restent dans l'espace KV. Tant que `REMINDER_URL` est vide, l'appli ne propose pas les rappels.

## La suite

Ce qui est prévu est décrit dans [`ROADMAP.md`](ROADMAP.md).

## Lancer en local

Ouvrez simplement `index.html` dans un navigateur, ou servez le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

## Déploiement sur GitHub Pages

Le dépôt contient un workflow (`.github/workflows/deploy.yml`) qui déploie automatiquement le site à chaque push sur `main`. Il peut aussi être lancé à la main depuis l'onglet **Actions** (bouton « Run workflow »).

Une seule chose à faire une fois, par un admin du dépôt : dans **Settings → Pages**, choisir **Source : GitHub Actions** (la première activation de Pages ne peut pas être faite par le workflow lui-même).

Le site est ensuite disponible sur `https://<votre-utilisateur>.github.io/quiztiti/`.

(Alternative sans workflow : Settings → Pages → « Deploy from a branch » → branche `main`, dossier `/ (root)` — l'application étant statique, ça fonctionne aussi.)

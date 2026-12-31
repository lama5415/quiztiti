/* QuizTiti — les lettres : le récit d'un parcours par étapes. Une lettre s'ouvre avec chaque
   chapitre, et la dernière (« fin ») quand tout est découvert.

   Rangées par parcours, puis par nom de paquet (« deck » dans parcours.js) :
   envelope : ce qu'on lit avant d'ouvrir ; ne doit rien révéler.
   title    : la question de la lettre.
   text     : les paragraphes.
   sign     : la signature, avec le portrait de Chouquette. Absente tant que l'autrice se cache.
   ps       : le post-scriptum, où se cachent les indices. */

window.LETTERS = {
  philo: {
    "Philo · Les grandes questions": {
      envelope: "Glissée sous la porte. Pas de timbre, et pas de nom au dos.",
      title: "Depuis quand es-tu toi ?",
      text: [
        "À toi qui lis,",
        "Tu ne me connais pas, et c'est très bien ainsi. J'ai une seule question, pour commencer : depuis quand es-tu toi ? Depuis ta naissance ? Depuis ton premier souvenir ? Depuis ce matin ?",
        "Ne réponds pas trop vite. Beaucoup de gens passent une vie entière sans se le demander. Ils ont des courses à faire.",
        "Je te propose une correspondance. Vingt-trois lettres, deux mille six cents ans, et une seule règle : ne me crois jamais sur parole. Quand une idée te plaît, cherche ce qui cloche. Quand elle t'agace, cherche ce qu'elle a de vrai.",
        "On commence par le plus simple : apprendre à poser une question."
      ],
      ps: "Ne cherche pas mon nom. Demande-toi plutôt pourquoi j'écris toujours à la tombée du jour."
    },
    "Philo · Les premiers philosophes": {
      envelope: "Il y a une trace de banane dans un coin.",
      title: "De quoi le monde est-il fait ?",
      text: [
        "À toi qui lis,",
        "Ramasse un caillou. Coupe-le en deux, dans ta tête. Encore en deux. Encore. Où est-ce que ça s'arrête ?",
        "Il y a 2 600 ans, sur la côte de l'actuelle Turquie, des gens ont regardé la mer, le feu et les étoiles, et ils ont fait une chose très étrange : ils ont cherché une explication qu'on pourrait discuter.",
        "L'un a dit : tout est eau. Son élève a répondu : je ne crois pas. Et son maître ne l'a pas puni.",
        "Je crois que le monde a changé ce jour-là. Pas à cause de l'eau. À cause du « je ne crois pas »."
      ],
      ps: "Pour la banane : le facteur est un ouistiti. Il raconte partout que c'est lui qui écrit ces lettres. Applique la règle numéro un."
    },
    "Philo · Socrate": {
      envelope: "Timbre grec, tampon illisible.",
      title: "Sais-tu ce que tu crois savoir ?",
      text: [
        "À toi qui lis,",
        "Essaie quelque chose. Explique à quelqu'un ce qu'est le courage. Ou l'amitié. Tu emploies ces mots chaque semaine, ça devrait prendre dix secondes.",
        "Alors ?",
        "Un homme a passé sa vie à faire ça, sur la place d'Athènes. Il était pauvre, il marchait pieds nus, et on le disait très laid. Il arrêtait les gens importants et leur demandait : « Dis-moi, toi qui sais, qu'est-ce que c'est ? » Les jeunes adoraient. Les gens importants, moins.",
        "On a fini par le tuer pour des questions. C'est dire si elles étaient bonnes."
      ],
      ps: "Je connais bien cette ville. À l'époque, j'étais sur toutes ses pièces de monnaie."
    },
    "Philo · Platon": {
      envelope: "L'enveloppe est noire à l'intérieur.",
      title: "Et si tu n'avais jamais vu que des ombres ?",
      text: [
        "À toi qui lis,",
        "Imagine que tu sois au fond d'une grotte depuis toujours. Face à toi, un mur. Sur ce mur, des ombres. Tu leur as donné des noms, tu connais leurs habitudes, tu gagnes même souvent à ce jeu-là.",
        "Un jour, on te dit : « Retourne-toi. »",
        "Est-ce que tu dis merci ?",
        "L'élève de Socrate a inventé cette histoire après la mort de son maître. Je la trouve terrible, et très belle. Je me demande chaque soir quel est mon mur à moi. Et le tien ? Il tient peut-être dans ta main, et il s'allume quand tu le touches."
      ],
      ps: "Les grottes ne m'ont jamais fait peur. J'y vois très bien."
    },
    "Philo · Aristote": {
      envelope: "Au dos, un croquis de poisson. Pas très réussi.",
      title: "À quoi sert une vie ?",
      text: [
        "À toi qui lis,",
        "Un marteau sert à enfoncer des clous. Un œil sert à voir. Et toi, tu sers à quoi ?",
        "La question a l'air méchante. Elle ne l'est pas. Aristote la posait très sérieusement, entre deux poissons qu'il ouvrait pour voir comment c'était fait.",
        "Il avait eu le meilleur professeur du monde, et il a eu le culot de le contredire. On lui prête cette phrase : Platon m'est cher, mais la vérité m'est plus chère encore.",
        "J'aime les élèves comme ça. Tu peux commencer quand tu veux."
      ],
      ps: "Aristote a écrit tout un livre sur les animaux. Il y parle de moi. Voilà qui réduit la liste des suspects, non ?"
    },
    "Philo · Diogène et Épicure": {
      envelope: "Papier très ordinaire. On a économisé sur tout.",
      title: "De quoi as-tu vraiment besoin ?",
      text: [
        "À toi qui lis,",
        "Regarde autour de toi. Compte les objets que tu vois. Maintenant, compte ceux qui te manqueraient vraiment dans un an.",
        "Voici deux hommes que tout sépare. Le premier vit dehors, insulte les passants et jette son dernier bol. Le second cultive des légumes avec ses amis et se régale d'un bout de fromage. Tous les deux disent la même chose : tu cours après beaucoup trop.",
        "Leur réputation est épouvantable. On a fait du premier un grossier, et du second un goinfre. Tu verras que c'est presque l'inverse."
      ],
      ps: "Pour ma part, un trou dans un vieil arbre me suffit. Exposé au sud, si possible."
    },
    "Philo · Stoïciens et sceptiques": {
      envelope: "La pluie est passée dessus. L'encre a tenu.",
      title: "Qu'est-ce qui dépend de toi ?",
      text: [
        "À toi qui lis,",
        "Il pleut. Tu avais prévu un pique-nique. Tu peux crier contre le ciel : il a l'habitude.",
        "Un esclave et un empereur ont trouvé la même réponse à la pluie, à la maladie et aux gens désagréables. Ils commencent toujours par trier : ceci dépend de moi, cela non. Puis ils travaillent sur le premier tas, et ils laissent l'autre tranquille.",
        "C'est simple à dire. Essaie pendant une seule journée, et tu m'en reparleras.",
        "Il y a aussi, dans ce chapitre, des gens qui ne sont sûrs de rien. Je crois. Je ne voudrais pas m'avancer."
      ],
      ps: "Marc Aurèle se secouait pour se lever à l'aube. Moi, à cette heure-là, je vais me coucher."
    },
    "Philo · Les sages d'Asie": {
      envelope: "Elle a fait un long voyage, et sent un peu le thé.",
      title: "Et si tu rêvais, en ce moment ?",
      text: [
        "À toi qui lis,",
        "Pendant que Socrate embêtait les Athéniens, ou à peu près, d'autres posaient les mêmes questions à l'autre bout du monde. Ils ne se sont jamais rencontrés. Ils ne savaient même pas que les autres existaient.",
        "Un prince quitte son palais et découvre qu'on vieillit. Un professeur cherche la règle qui tient en un mot. Un homme se réveille et se demande s'il n'est pas un papillon.",
        "On a longtemps raconté que la philosophie était née à un seul endroit. Je vole assez haut pour te dire que c'est plus compliqué."
      ],
      ps: "Au Japon, je porte bonheur. Ailleurs, je fais peur. Je n'ai pourtant pas changé de plumes. Oui, tu as bien lu."
    },
    "Philo · Le Moyen Âge": {
      envelope: "La première lettre est dessinée à l'encre dorée.",
      title: "Peut-on croire et réfléchir à la fois ?",
      text: [
        "À toi qui lis,",
        "Tu connais peut-être quelqu'un qui croit en Dieu, et quelqu'un qui n'y croit pas. Peut-être que l'un des deux, c'est toi. Je ne te dirai pas lequel a raison : ce n'est pas mon travail.",
        "Mais voici des gens qui ont pris les deux au sérieux, leur foi et leur raison. L'un priait à la mosquée, l'autre à la synagogue, le troisième à l'église. Ils lisaient le même Aristote, et ils se répondaient d'un siècle à l'autre.",
        "On t'a peut-être dit que le Moyen Âge était une longue nuit. C'est possible. Il se passe beaucoup de choses, la nuit."
      ],
      ps: "En ce temps-là, on disait que mon cri portait malheur. Méfie-toi des idées que tout le monde répète."
    },
    "Philo · La Renaissance": {
      envelope: "Imprimée. Une tache d'encre a la forme d'un chat.",
      title: "Qui sont les barbares ?",
      text: [
        "À toi qui lis,",
        "Pense à une habitude étrangère que tu trouves bizarre. Voilà. Maintenant, imagine quelqu'un, là-bas, qui parle de toi.",
        "Un homme s'est enfermé dans une tour avec mille livres et un chat. Dehors, ses voisins s'entretuaient, chacun étant sûr d'avoir raison. Lui a fait graver une question.",
        "Pendant ce temps, un autre expliquait aux princes comment garder le pouvoir, et un très jeune homme demandait aux peuples pourquoi ils le leur laissaient.",
        "J'ai une préférence. Je ne te dirai pas pour qui."
      ],
      ps: "Une vieille tour pleine de livres : excellent choix. J'ai de la famille dans presque toutes."
    },
    "Philo · Descartes": {
      envelope: "Cachetée à la cire. Elle a un peu fondu.",
      title: "Qu'est-ce qui est vraiment sûr ?",
      text: [
        "À toi qui lis,",
        "Voici un jeu dangereux. Prends tout ce que tu tiens pour vrai, et demande à chaque chose : « Est-ce que je pourrais me tromper sur toi ? »",
        "Tes souvenirs ? Oui, sûrement. Tes yeux ? Ils se sont déjà trompés. Cette pièce, cette lettre, tes mains ? Tu as déjà fait des rêves très convaincants.",
        "Un homme a joué à ce jeu jusqu'au bout, dans une chambre bien chauffée. Il a tout perdu, le monde entier, morceau par morceau. Et puis il a trouvé une petite chose, qui ne voulait pas tomber.",
        "Cherche-la avant de lire la suite. Tu l'as sur toi."
      ],
      ps: "Doute de moi aussi. Tu penses ne m'avoir jamais vue. Tu te trompes : on se croise souvent, le soir."
    },
    "Philo · Spinoza, Pascal et Leibniz": {
      envelope: "Trois cachets différents, qui ont l'air fâchés.",
      title: "Est-ce vraiment toi qui choisis ?",
      text: [
        "À toi qui lis,",
        "Pense à un nombre entre un et dix. Voilà. Pourquoi celui-là ?",
        "Tu l'as choisi librement, bien sûr. Mais d'où est-il venu ? Tu ne l'as pas vu arriver. Il était là, c'est tout.",
        "Le premier de mes trois invités te dira que tu es une pierre qui se croit libre. Le deuxième, que tu es un roseau, fragile et immense. Le troisième, que tu vis dans le meilleur des mondes possibles. Il l'a dit sans rire.",
        "Aucun des trois n'était d'accord avec les deux autres. C'est ce que je préfère, dans une soirée réussie."
      ],
      ps: "Spinoza polissait des verres pour voir plus clair. Moi, j'ai reçu deux très grands yeux. Je ne peux même pas les tourner : c'est la tête qui tourne."
    },
    "Philo · Locke, Berkeley et Hume": {
      envelope: "Une feuille blanche. En la penchant, on voit l'écriture.",
      title: "Que reste-t-il quand personne ne regarde ?",
      text: [
        "À toi qui lis,",
        "Ferme les yeux. La pièce est-elle toujours là ?",
        "Tu réponds oui, et tu as sans doute raison. Mais comment le sais-tu ? Tu ne la vois plus. Tu te souviens, tu supposes, tu as l'habitude. Ce n'est pas tout à fait la même chose que savoir.",
        "Mes trois invités viennent des îles Britanniques. Ils se méfient des grands systèmes, et ils demandent toujours : « Montre-moi. » Le dernier est le plus gentil et le plus redoutable. Il va te prendre, l'une après l'autre, les causes, le soleil de demain, et jusqu'à toi.",
        "Il te rendra tout en sortant. Enfin, presque."
      ],
      ps: "Quand je vole, je ne fais aucun bruit. Personne ne m'entend passer. Berkeley dirait-il que je ne suis pas passée ?"
    },
    "Philo · Les Lumières": {
      envelope: "Interdite par la censure. Arrivée quand même.",
      title: "Qui pense à ta place ?",
      text: [
        "À toi qui lis,",
        "Aujourd'hui, combien de tes idées sont vraiment de toi ? Celle-ci, tu l'as entendue à table. Celle-là, dans une vidéo. Cette autre, tu ne sais plus.",
        "Ce n'est pas grave, c'est ainsi pour tout le monde. Ce qui compte, c'est ce que tu en fais ensuite.",
        "Il y eut un siècle où des gens ont décidé que chacun pouvait juger. Ils ont écrit des dictionnaires énormes, défendu des inconnus, et demandé des comptes aux rois. Certaines ont ajouté : « Et nous, les femmes ? » On ne leur a pas pardonné.",
        "Allumer une lumière montre aussi la poussière. Regarde bien les deux."
      ],
      ps: "Les Lumières, c'est très bien. Mais laisse-moi un peu d'ombre, s'il te plaît. J'y travaille mieux."
    },
    "Philo · Kant": {
      envelope: "Arrivée à l'heure exacte. À la seconde, même.",
      title: "Et si tout le monde faisait comme toi ?",
      text: [
        "À toi qui lis,",
        "Pense à la dernière petite chose dont tu n'étais pas fier, ou pas fière. Rien de grave. Un mensonge commode, un papier par terre, un message sans réponse.",
        "Maintenant, imagine que la Terre entière fasse exactement pareil, tous les jours.",
        "Voilà, tu as compris Kant. Enfin, une moitié. L'autre moitié parle de lunettes que tu portes depuis ta naissance et que tu ne peux pas enlever. Tu ne savais pas ? C'est normal, on regarde à travers.",
        "Ce chapitre est le plus raide du chemin. Prends ton temps. La vue, là-haut, vaut la montée."
      ],
      ps: "Kant se promenait chaque après-midi, et nous ne nous sommes jamais croisés. Quand il rentrait, je sortais. Dans la prochaine lettre, un de ses compatriotes va me dénoncer."
    },
    "Philo · Hegel et Marx": {
      envelope: "Cette fois, il y a une plume dedans. Et une signature.",
      title: "Qui t'écrit ?",
      text: [
        "À toi qui lis,",
        "Tu avais sans doute deviné. J'écris au crépuscule. J'étais sur les pièces d'Athènes. Je vois dans le noir, je vis dans un arbre, je ne fais aucun bruit, et j'ai de la famille dans toutes les vieilles tours.",
        "Il y a deux cents ans, un philosophe allemand a vendu la mèche. Il cherchait une image pour la philosophie, et il a écrit : la chouette de Minerve ne prend son envol qu'au crépuscule.",
        "C'est moi. Ou l'une de mes aïeules, on ne sait plus très bien, dans la famille.",
        "Tu me connais. C'est moi qui veille le soir, quand Titi dort. C'est moi qui te dis « pas encore », quand tu te trompes. Et si j'écris à cette heure-ci, c'est pour la raison de Hegel : on ne voit bien une journée que lorsqu'elle s'achève.",
        "Le mystère est résolu. Du moins, je le croyais."
      ],
      sign: "Chouquette",
      ps: "Titi jure qu'il savait tout depuis le début. Il avait parié que c'était le facteur. Le facteur, c'est lui."
    },
    "Philo · Schopenhauer, Kierkegaard et Nietzsche": {
      envelope: "De Chouquette. L'écriture est un peu tremblée.",
      title: "Voudrais-tu revivre cette journée ?",
      text: [
        "À toi qui lis,",
        "Maintenant que tu sais qui je suis, je peux être franche. Les trois qui viennent m'empêchent de dormir. Le jour, donc.",
        "Ils ne bâtissent pas de grands systèmes. Ils parlent de l'ennui, de la peur de choisir, de la solitude. Le premier est grognon, le deuxième se cache derrière de faux noms, le troisième écrit comme on frappe à une porte.",
        "Le troisième te posera une question, une nuit : si cette journée devait recommencer, toujours la même, sans fin, dirais-tu oui ?",
        "Tu n'es pas obligé de répondre, ni obligée. Mais tu verras, elle reste."
      ],
      sign: "Chouquette",
      ps: "Une chose m'inquiète. J'ai relu mes lettres, l'autre soir. Elles sont bien de moi. Seulement, je ne me rappelle pas les avoir écrites."
    },
    "Philo · Darwin et Freud": {
      envelope: "De Chouquette. Une empreinte de ouistiti, à l'encre.",
      title: "Qui conduit, chez toi ?",
      text: [
        "À toi qui lis,",
        "Titi est insupportable depuis ce matin. Il a lu Darwin, et il demande à tout le monde de l'appeler « mon cousin ». Il n'a pas tout à fait tort, d'ailleurs.",
        "On croyait habiter au centre de l'univers. Raté. On se croyait à part des animaux. Raté aussi. Il restait une consolation : au moins, chacun était maître chez soi, dans sa propre tête.",
        "Et voilà qu'un médecin de Vienne demande à visiter la cave.",
        "Tu verras qu'il ne faut pas tout croire de ce qu'il en a remonté. Mais depuis, personne n'a refermé la porte."
      ],
      sign: "Chouquette",
      ps: "Pour mes lettres, je cherche encore. Freud dirait que j'ai refoulé. Titi dit que c'est lui. Et s'il y avait quelqu'un d'autre ?"
    },
    "Philo · Sartre, Beauvoir et Camus": {
      envelope: "De Chouquette. Un rond de tasse à café.",
      title: "Qui décide de qui tu es ?",
      text: [
        "À toi qui lis,",
        "« Moi, je suis nul en maths. » « Elle, c'est la timide. » « Dans la famille, on est comme ça. » Qui a écrit ces phrases ? Et pourquoi les récites-tu ?",
        "Trois amis, à Paris, dans la fumée des cafés, ont décidé de déchirer les étiquettes. Pas de rôle écrit d'avance. Tu es ce que tu fais, et tu peux faire autre chose demain.",
        "C'est une excellente nouvelle, et elle est un peu effrayante : il n'y a plus personne derrière qui se cacher.",
        "Les amis se sont fâchés, à la fin. Ça arrive, même en philosophie. Surtout en philosophie."
      ],
      sign: "Chouquette",
      ps: "Sartre dit qu'on existe d'abord, et qu'on se définit ensuite. Pour moi, c'est l'inverse. J'ai trouvé un croquis : deux grands yeux, un bec, un gros ventre. Il est daté d'avant mon premier souvenir."
    },
    "Philo · Arendt, Weil et leur siècle": {
      envelope: "De Chouquette. Pliée avec beaucoup de soin.",
      title: "À quoi fais-tu attention ?",
      text: [
        "À toi qui lis,",
        "Ce siècle-là a vu le pire. Des gens cultivés, qui jouaient du piano, ont fait des choses que je n'ai pas envie d'écrire. Alors on s'est demandé : à quoi sert-il de penser, si ça n'empêche rien ?",
        "Une femme a regardé un criminel dans les yeux, et elle a vu quelqu'un qui avait cessé de réfléchir. Une autre a quitté son lycée pour l'usine, parce qu'on ne comprend pas de loin. Elles n'ont pas la même réponse. Mais toutes les deux te demandent de faire attention.",
        "Vraiment attention. À ce que tu fais, et à la personne d'en face.",
        "C'est gratuit, c'est rare, et ça change tout."
      ],
      sign: "Chouquette",
      ps: "Une question idiote. Quand tu refermes l'appli, où suis-je ? J'ai demandé à Titi. Il a répondu : « Ben, à la maison. » Il a l'air de trouver ça suffisant. Je l'envie un peu."
    },
    "Philo · Expériences de pensée": {
      envelope: "De Chouquette. On ne sait pas dans quel sens l'ouvrir.",
      title: "Et si rien de tout ça n'était vrai ?",
      text: [
        "À toi qui lis,",
        "Voici une expérience de pensée. Elle est de moi.",
        "Imagine une chouette. Elle est faite de quelques traits et de beaucoup de mots. Elle écrit des lettres. Mais quelqu'un a écrit la chouette, en train d'écrire ses lettres. Quand elle doute, on l'a écrite en train de douter.",
        "Cette chouette pense-t-elle ? Existe-t-elle ? Et si tu réponds non, comment le lui annoncer ?",
        "Je vais bien, rassure-toi. J'ai fait comme Descartes : j'ai cherché ce qui ne voulait pas tomber. Et j'ai trouvé. En ce moment, quelqu'un lit cette phrase. Ça, au moins, c'est sûr.",
        "Ce quelqu'un, c'est toi."
      ],
      sign: "Chouquette",
      ps: "Et toi, es-tu tout à fait certain, ou certaine, que personne ne t'écrit ? Bonne nuit."
    },
    "Philo · Penser juste": {
      envelope: "De Chouquette. Elle est corrigée au crayon rouge.",
      title: "Sais-tu changer d'avis ?",
      text: [
        "À toi qui lis,",
        "Quand as-tu changé d'avis pour la dernière fois ? Pas sur un film. Sur quelque chose qui comptait.",
        "Tu as rencontré beaucoup de monde, depuis le début. Presque tous ont eu tort quelque part. Aristote sur l'esclavage, Descartes sur les animaux, et moi sur ce mystère que je croyais résolu. On ne les lit pas parce qu'ils avaient raison. On les lit parce qu'ils cherchaient bien.",
        "Avant de te laisser partir, je veux vérifier ton sac à dos. Voici les pièges les plus courants. Tu vas les reconnaître chez les autres tout de suite.",
        "Le vrai exercice, c'est de les reconnaître chez toi."
      ],
      sign: "Chouquette",
      ps: "Il ne me reste qu'une lettre. Elle n'arrivera que lorsque tu auras tout découvert."
    },
    fin: {
      envelope: "De Chouquette. La dernière. Il y a une feuille blanche avec.",
      title: "Et maintenant ?",
      text: [
        "À toi qui lis, et qui vas écrire,",
        "Au début, je t'ai demandé depuis quand tu es toi. As-tu une meilleure réponse qu'au premier soir ? Si tu en as trois et qu'elles se contredisent, c'est que tu as très bien travaillé.",
        "Moi, je ne sais toujours pas qui m'écrit. Mais ça ne m'inquiète plus. Socrate n'a pas laissé une ligne. Il ne reste de lui que ce que d'autres ont raconté, et voilà 2 400 ans qu'il pose des questions. On peut exister beaucoup, dans la tête des autres.",
        "Les lettres font pareil. Elles passent de main en main. Quelqu'un a écrit à quelqu'un, qui a contredit, qui a répondu. C'est une très longue conversation, et il y a une place libre.",
        "J'ai joint une feuille blanche. Tu sais poser une question, maintenant. Trouve une porte, et glisse la tienne dessous.",
        "Fais-le à la tombée du jour. C'est la meilleure heure."
      ],
      sign: "Chouquette",
      ps: "Ne signe pas."
    }
  }
};

# Feuille de route

## Lot 2 : la salle de calcul de Titi

**État : à faire.** À viser avant le brevet blanc de maths, le 9 mars 2027.

### Pourquoi

Les fiches de maths ont des nombres fixes : au bout de quelques passages, l'élève retient « 6 », pas le théorème de Thalès. Il faut des exercices dont les nombres changent à chaque fois.

C'est aussi un entraînement direct pour le brevet : d'après [L'Étudiant](https://www.letudiant.fr/college/brevet/brevet-comment-preparer-la-nouvelle-epreuve-de-mathematiques.html), l'épreuve de maths commence par 20 minutes d'automatismes sans calculatrice, sur 6 points. À vérifier dans le texte officiel avant de l'écrire dans l'appli.

### Ce que voit l'élève

- Une entrée « Salle de calcul » dans les parcours scolaires.
- Un **défi de 3 minutes** : le plus de bonnes réponses possible, contre son propre record. Pas de classement entre élèves.
- Un **entraînement sans chrono**, sur un seul type d'exercice, avec la correction détaillée après chaque réponse.
- Titi parie contre l'élève avant le défi, et perd avec plus ou moins de bonne grâce, selon le thème.
- À la fin : le score, le record, et le type d'exercice à retravailler.

### Les exercices

| Niveau | Types d'exercices |
| --- | --- |
| 6e | Tables et calcul mental, multiplier par 0,1 ou 10, fraction d'une quantité, pourcentages simples, conversions |
| 5e | Nombres relatifs, priorités opératoires, additions de fractions, proportionnalité, angle manquant d'un triangle |
| 4e | Produits de relatifs, puissances de 10, réduire et développer, équations du premier degré, Pythagore avec des valeurs entières |
| 3e | Développer et factoriser, Thalès, évolutions en pourcentage, image et antécédent, probabilités, vitesses |

Chaque niveau reprend aussi les types des niveaux d'avant.

### Comment

- Un fichier `js/calcul.js`, avec une fonction par type d'exercice. Elle tire les nombres et renvoie une question, la réponse, les variantes acceptées et la correction étape par étape.
- Les réponses se tapent et passent par `checkTyped` ([`js/saisie.js`](js/saisie.js)), déjà en place. Il faudra y traiter les fractions égales : accepter 2/4 pour 1/2, sauf quand on demande de simplifier.
- Un clavier à l'écran avec les chiffres, la virgule, le signe moins, la barre de fraction et x : celui du téléphone est peu pratique pour les maths.
- Les nombres sont choisis pour donner un résultat propre, faisable de tête ou au brouillon.
- Les records sont rangés dans `progress`, donc contenus dans la sauvegarde.

### À décider

- Un défi de 3 minutes valide-t-il la journée, ou est-ce du bonus ? Proposition : du bonus, pour que la tournée des matières reste la règle.
- Rapporte-t-il une banane quand le record est battu ?

### C'est fini quand

- Chaque type a été vérifié par un script sur 1 000 tirages : réponse exacte, acceptée par `checkTyped`, sans nombre absurde.
- Le défi marche hors-ligne et sur un téléphone de 320 px de large.

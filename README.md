# QCM Droit L2

Site de QCM interactifs pour réviser les cours de deuxième année de droit.
HTML, CSS et JavaScript, sans dépendance ni étape de compilation.

## Lancer en local

```bash
php -S localhost:8000
```

Puis ouvrir <http://localhost:8000>. Ouvrir `index.html` en double-cliquant ne fonctionne pas :
le navigateur bloque alors le chargement des questions.

## Organisation

```
index.html            accueil : liste des cours
matiere.html          page d'un cours : ses QCM
correction.html       erreurs relevées dans les cours, avec leurs corrections
quiz.html             page unique pour tous les QCM et l'examen blanc
assets/css, js, fonts
data/matieres.json    catalogue des matières et des QCM
data/<matiere>/       un fichier de questions par QCM
data/corrections/     un fichier de corrections par matière
assets/img/corrections/  extraits des notes affichés à côté des erreurs
Docs/                 cours et maquettes, exclus de Git
```

## Ajouter un QCM

1. Créer `data/<matiere>/<qcm>.json` :

   ```json
   [
     {
       "q": "La question ?",
       "bonnes": ["Une ou plusieurs bonnes réponses"],
       "pieges": ["Des mauvaises réponses", "plausibles"],
       "explication": "Pourquoi, et la confusion à éviter."
     }
   ]
   ```

   Les choix sont mélangés à l'affichage. Pour un vrai/faux, utiliser `"Vrai"` et `"Faux"`.

2. Déclarer le QCM dans `data/matieres.json`. L'`id` doit être le nom du fichier sans `.json`.

Un cours dont la liste `qcm` est vide s'affiche avec la mention « Bientôt ».

Avec `"facultatif": true`, un QCM reste accessible mais ne compte ni dans l'avancement ni dans l'examen blanc.

## Ajouter une correction de cours

Créer `data/corrections/<matiere>.json` (listes `erreurs`, `aVerifier` et `manques`), puis ajouter
`"correction": true` à la matière dans `data/matieres.json`. Chaque erreur doit citer une source.
Pour les tris, elle précise aussi `categorie` (Date, Nom, Juridiction, Faits, Règle), `theme` et `date` (AAAA-MM-JJ).
Les thèmes sont listés dans `themes`. Un cours d'histoire utilise `epoques` et `epoque` au lieu de `date`.

## Polices

Inter et JetBrains Mono, sous licence SIL Open Font License 1.1.

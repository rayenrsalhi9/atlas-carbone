# Atlas Carbone

Cours visuel statique en français : scopes 1, 2, 3 et MACF (CBAM), expliqués
étape par étape sur un schéma isométrique.

## Lancer

Ouvrir `index.html` dans un navigateur. Aucun build, aucune dépendance, aucun
serveur nécessaire (`file://` fonctionne).

Pour un serveur local :

```bash
python3 -m http.server 8080
```

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | coquille : barre haute, 3 colonnes, points d'ancrage |
| `style.css` | feuille unique, variables de couleur en tête |
| `data/cours.js` | **tout le contenu** : modules, leçons, étapes, facteurs |
| `moteur.js` | projection isométrique, rendu de la scène, navigation |
| `rea.md` | analyse du site de référence — à lire avant de modifier le moteur |

## Ajouter une leçon

1. Ajouter un objet dans `COURS.lessons` de `data/cours.js` (voir le schéma
   complet en tête du fichier).
2. Ajouter son `id` dans `lessons` du module concerné, dans `COURS.modules`.

Rien à toucher dans le moteur : la barre latérale, la progression, le schéma,
les étapes et le quiz sont générés depuis la donnée.

Une leçon déclare son `cast` (les objets, avec des positions fixes) une seule
fois ; chaque étape dit seulement ce qu'elle allume (`scene.on`) et ce qui
circule (`scene.flux`).

## Vérification des données

`node -e 'global.window={};require("./data/cours.js");console.log(window.COURS.lessons.length)'`

## Avant publication

Les 24 facteurs d'émission de `COURS.factors` sont marqués `verified: false` :
ce sont des valeurs de travail, pas des données sourcées. Chacune doit être
remplacée par une valeur officielle datée (ADEME, AIE, opérateur de réseau)
avant toute mise en ligne. Les pages qui citent un chiffre doivent citer sa
source dans le texte.

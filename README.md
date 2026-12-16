# Oubeid Allah Fadhel

Cours visuel interactif en français pour comprendre un bilan carbone : les trois
scopes, le MACF (CBAM), la formule de calcul des émissions et les cartes
d'émissions par région.

Site 100 % statique : pas de serveur, pas de base de données, pas de clé d'API,
aucune requête réseau à l'exécution hormis les polices Google Fonts. La
progression et le thème sont stockés dans le `localStorage` du visiteur.

## Développement

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Commande            | Rôle                                            |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Serveur de développement avec rechargement      |
| `npm run build`     | Vérification des types puis build dans `dist/`  |
| `npm run preview`   | Sert `dist/` tel qu'il sera servi en production |
| `npm run typecheck` | Types uniquement, sans build                    |

## Déploiement (Cloudflare Pages)

Le site est un build statique dans `dist/`. Configuration Pages :

| Réglage                 | Valeur           |
| ----------------------- | ---------------- |
| Framework preset        | `Vite`           |
| Build command           | `npm run build`  |
| Build output directory  | `dist`           |
| Variables d'environnement | aucune         |

Soit par Git (recommandé) : pousser le dépôt puis connecter le repo dans le
tableau de bord Pages. Soit manuellement : `npx wrangler pages deploy dist`.

Deux fichiers sont copiés depuis `public/` et lus par l'hébergeur :

- `_headers` — CSP stricte, `nosniff`, `Referrer-Policy`, HSTS, cache immuable
  sur `/assets/*` (noms de fichiers empreintés par Vite).
- `theme-init.js` — applique le thème avant le premier rendu pour éviter un
  clignotement. Il est chargé comme fichier externe plutôt qu'en ligne, ce qui
  permet à la CSP de rester `script-src 'self'` sans exception `unsafe-inline`.

Le routage passe par le fragment d'URL (`#/lecon/etape`), donc aucune règle de
réécriture SPA n'est nécessaire et toutes les pages profondes sont partageables.

Si vous activez Cloudflare Web Analytics dans le tableau de bord, ajoutez
`https://static.cloudflareinsights.com` à `script-src` et
`https://cloudflareinsights.com` à `connect-src` dans `public/_headers` : sans
cela la CSP bloque le script de mesure.

`base` vaut `./` dans `vite.config.ts` : le build fonctionne à la racine d'un
domaine comme dans un sous-répertoire, sans reconstruction.

## À faire quand un nom de domaine sera disponible

Ajouter dans `index.html` les balises qui exigent une URL absolue, puis
redéployer :

```html
<link rel="canonical" href="https://exemple.fr/" />
<meta property="og:url" content="https://exemple.fr/" />
<meta property="og:image" content="https://exemple.fr/og.png" />
```

et passer `twitter:card` de `summary` à `summary_large_image`. Aucune autre
modification n'est requise.

## Contenu et structure

| Chemin                    | Rôle                                                      |
| ------------------------- | --------------------------------------------------------- |
| `src/data/curriculum.ts`  | Tout le contenu : modules, leçons, étapes, facteurs       |
| `src/data/*Emissions.ts`  | Données des cartes (Tunisie, monde)                       |
| `src/components/`         | Interface : barre haute, sommaire, scènes, panneaux       |
| `src/engine/`             | Projection isométrique et primitives de dessin            |
| `docs/reference/`         | Notes et captures de la phase de conception (non publié)  |

### Ajouter une leçon

1. Ajouter l'objet dans `CURRICULUM.lessons` de `src/data/curriculum.ts`.
2. Ajouter son `id` au tableau `lessons` du module concerné.

Le sommaire, la progression, le schéma isométrique et les étapes se déduisent de
la donnée. Une leçon déclare son décor une fois ; chaque étape indique seulement
ce qui s'allume (`scene.on`) et ce qui circule (`scene.flux`).

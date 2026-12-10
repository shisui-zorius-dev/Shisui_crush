# Déploiement de la page de jumelage sur Cloudflare Pages

Le bot lui-même ne peut pas tourner sur Cloudflare Pages : Pages ne sert que des
fichiers statiques, alors que le bot garde une connexion WhatsApp ouverte
(Baileys). La répartition est donc :

| Élément | Hébergé sur | Rôle |
| --- | --- | --- |
| Page de jumelage | Cloudflare Pages | affiche le code, les boutons, la session |
| Bot + API `/api/pair`, `/api/status` | Render (`dentsu-kill-bot.onrender.com`) | connexion WhatsApp |

La page est déjà prête dans `public/pairing.html` ; `npm run pages:build` la
copie dans `pages/` et ajoute la réécriture qui envoie `/api/*` vers Render.

## 1. Construire le dossier

```sh
PAIR_API_HOST=dentsu-kill-bot.onrender.com npm run pages:build
```

Cela crée `pages/` avec :

- `index.html` — la page de jumelage ;
- `_redirects` — `/api/* → https://dentsu-kill-bot.onrender.com/api/:splat` (statut 200) ;
- `_headers` — en-têtes de sécurité ;
- `404.html`.

Le proxy 200 garde le navigateur sur le domaine `pages.dev` : pas de CORS, et
le `?secret=` de la page continue de fonctionner.

## 2. Créer le projet Pages

### A. Dépôt connecté à Cloudflare (Git) — configuration à vérifier

Cloudflare déploie une copie du dépôt : il faut donc que la page soit à un
endroit qu'il sert. Le dépôt contient déjà `index.html`, `404.html`,
`_redirects`, `_headers`, `pairing/` et `.assetsignore` générés.

Dans **Settings → Build & deployments** :

| Réglage | Valeur |
| --- | --- |
| Framework preset | `None` |
| Build command | *(vide)* |
| Build output directory | `/` (racine) |

Sans build command, Cloudflare publie la racine telle quelle : `/` sert
`index.html`, et `.assetsignore` limite les fichiers publics à ceux-là (le code
du bot n'est pas exposé).

> Si Cloudflare avait un build command `npm run pages:build`, c'est aussi
> correct : le script régénère `pages/` **et** les fichiers de la racine.

Après modification, **Deployments → Retry deployment** (ou un nouveau commit).
Le site répond alors sur `https://<projet>.pages.dev/`.

### B. Upload direct (sans Git)

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** →
   **Upload assets**.
2. Nom du projet : `dentsu-pairing`.
3. Glisser le dossier `pages/` (ou son ZIP) puis **Deploy**.

### C. Wrangler

```sh
npx wrangler login
npm run pages:deploy
```

## 3. Le lien répond 404 ?

C'est le symptôme d'un déploiement de la racine **sans** `index.html` à la
racine. Vérifier :

- `https://<projet>.pages.dev/public/pairing` fonctionne mais `/` renvoie 404
  → la page existe, il manque juste l'index racine : appliquer la config A.
- `/` renvoie 404 et `/public/pairing` aussi → le déploiement n'a pas abouti
  (onglet Deployments : build en échec ou aucun fichier).

## 4. Vérifier

- `https://dentsu-pairing.pages.dev/` affiche la console de jumelage.
- `https://dentsu-pairing.pages.dev/api/status?number=242000000000` doit
  répondre du JSON venant de Render (une erreur 404 « Aucun pairing… » est
  normale : c'est Render qui répond).

## 5. Si Render dort

Le plan gratuit de Render met le service en veille. La page affiche alors
« No code after 45s » : ouvrir une fois `https://dentsu-kill-bot.onrender.com/healthz`
réveille le service, puis relancer le jumelage.

## 6. Si le proxy `_redirects` ne suit pas

Certains comptes Pages refusent le proxy. Dans ce cas, la page accepte une
adresse d'API explicite :

```text
https://dentsu-pairing.pages.dev/?api=https://dentsu-kill-bot.onrender.com
```

On peut aussi fixer l'adresse une fois pour toutes dans
`public/pairing.html` :

```html
<meta name="pair-api" content="https://dentsu-kill-bot.onrender.com">
```

Dans ce mode, la page appelle Render en direct : il faut alors autoriser
l'origine Pages côté serveur avec la variable `PAGES_ORIGIN`
(par exemple `PAGES_ORIGIN=https://dentsu-pairing.pages.dev`). `server.js`
répond déjà aux requêtes `OPTIONS` (préflight CORS).

## 7. Mettre à jour la page plus tard

Modifier `public/pairing.html`, puis relancer :

```sh
PAIR_API_HOST=dentsu-kill-bot.onrender.com npm run pages:build
```

et redéployer `pages/` (ou lancer `npm run pages:deploy`). `server.js` sert la
même page : Render et Pages restent identiques.

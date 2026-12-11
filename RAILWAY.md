# Déploiement sur Railway

Le dépôt contient tout ce qu'il faut : `Dockerfile` (Node 20 + ffmpeg) et
`railway.toml` (build Dockerfile, healthcheck `/healthz`, redémarrage sur erreur).
Railway construit l'image, lance `node server.js`, puis vérifie `GET /healthz`
avant de router le trafic.

Le même service sert la page de jumelage (`/`), l'API (`/api/*`) et le bot
WhatsApp en arrière-plan.

---

## 1. Créer le service

1. [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
2. Autoriser Railway à lire le dépôt, puis choisir **Shisui_crush**.
3. Branche : `main`. Railway détecte `railway.toml` et construit le `Dockerfile`
   automatiquement — ne rien changer dans *Build Command* / *Start Command*.

Le premier build prend quelques minutes (installation des dépendances npm et
de ffmpeg). Les logs doivent finir par :

```
[web] http://0.0.0.0:<PORT>
```

## 2. Volume pour garder la session (recommandé)

Sans volume, chaque redéploiement efface `creds.json` et il faut rejumeler le
numéro. Avec un volume, la session survit aux mises à jour.

1. Service → **Variables** → ajouter `DATA_DIR=/data`.
2. Service → **Volumes** → **Add Volume**, point de montage : `/data`.
3. Ajouter `PURGE_SESSION_ON_BOOT=0` (sinon `lib/paths.js` purge la session à
   chaque démarrage, comportement par défaut pensé pour Render).

> Le volume doit être monté sur `/data`, pas sur `/app` : écraser le dossier de
> l'application casserait l'image.

## 3. Variables d'environnement

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `PORT` | fourni par Railway | port d'écoute ; `server.js` le lit déjà |
| `DATA_DIR` | recommandé (`/data`) | sessions et fichiers de jumelage |
| `PURGE_SESSION_ON_BOOT` | recommandé (`0`) | `0` conserve la session, `1` la purge |
| `WHATSAPP_NUMBER` | non | numéro jumelé automatiquement au démarrage |
| `PAIR_SECRET` | recommandé | protège `/api/pair`, `/api/status`, `/api/session` |
| `OWNER_PASSWORD` | recommandé | accès à `/owner` (défaut `alvali`) |
| `MAX_CONNECTIONS` | non | plafond de bots simultanés (défaut 80) |
| `SESSION` | non | session base64 si pas de volume (voir plus bas) |
| `PAGES_ORIGIN` | non | origine autorisée pour le CORS (défaut `*`) |

Si `PAIR_SECRET` est défini, ouvrez la page avec `?secret=<valeur>` ou envoyez
l'en-tête `x-pair-secret`.

## 4. Domaine et jumelage

1. Service → **Settings** → **Networking** → **Generate Domain**.
2. Ouvrir `https://<domaine>/` : la page de jumelage s'affiche.
3. Saisir le numéro WhatsApp (format international, sans `+`), valider.
4. WhatsApp → **Appareils connectés** → **Lier un appareil** → **Lier avec un
   numéro de téléphone** → saisir le code à 8 caractères affiché.
5. `https://<domaine>/healthz` doit renvoyer `"connected": true`.

## 5. Sans volume : session via variable

Si vous préférez ne pas payer de volume :

1. Jumelez une première fois, puis ouvrez `/api/session` (avec `PAIR_SECRET`
   si défini) pour récupérer le base64.
2. Collez-le dans la variable `SESSION` et mettez `PURGE_SESSION_ON_BOOT=0`.

La variable n'est lue qu'au démarrage et n'écrase jamais une session plus
récente déjà présente sur le disque.

## 6. Déploiement en CLI (optionnel)

```sh
npm i -g @railway/cli
railway login
railway link          # choisir le projet et le service
railway up            # envoyer le dossier courant
railway logs          # suivre les logs
```

## Dépannage

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Build `ERESOLVE` | `.npmrc` ignoré | il est copié avant `npm ci` dans le `Dockerfile` ; garder `legacy-peer-deps=true` |
| Healthcheck en échec | port non écouté | vérifier que `PORT` n'est pas écrasé par une variable manuelle |
| `connected: false` après jumelage | session purgée au redémarrage | `PURGE_SESSION_ON_BOOT=0` + volume `/data` |
| Bot déconnecté en boucle | deux instances ou deux services sur le même numéro | un seul replica, `numReplicas = 1` |
| Stickers/audio en erreur | ffmpeg absent | il est installé par le `Dockerfile` ; ne pas déployer en Nixpacks |
| `/api/pair` renvoie 401 | `PAIR_SECRET` défini | ajouter `?secret=` ou l'en-tête prévu |

Railway facture à l'usage après un crédit d'essai : vérifier la page tarifs
avant de laisser le service tourner en continu.

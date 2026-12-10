# Notes internes — shisui-bug-v17

> Fichier de travail, hors README : le README reste la vitrine publique.

## Identité du bot (2026-12-06)

- Nom affiché : `𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈  ༉ᬼ†⃟`
- Version : `V17.0` (`package.json` : `17.0.0`, paquet : `dentsu-bug-v17`)
- Le README n'est jamais modifié par ces changements d'identité.

### Où le nom apparaît

| Fichier | Usage |
|---|---|
| `setting/config.js` | `global.BOT_NAME`, `botName`, `botname`, `footer`, `mess.on`, `packname` |
| `lib/menu.js` | `MENU_BOT_NAME` (en-tête), `BOT_NAME`, `BOT_VERSION` |
| `case.js` | statut, logs console, cartes `externalAdReply`, réponses mode public/privé, exif sticker |
| `index.js` | bannière de connexion |
| `pair.js` | bannière de code de jumelage + confirmation de connexion |
| `public/pairing.html` | titre de la page + sous-titre de version |
| `package.json` / `package-lock.json` | nom et version du paquet |

## Menu et fiches développeurs

- `lib/menu.js` contient `THANKS` (VARNOX TECH, CID ERROR 404, TRASHCORE,
  LIMULE HUNUGERA) avec, pour chacun, `id` (`.credit_varnox`, `.credit_cid`,
  `.credit_trashcore`, `.credit_limule`), `text` exact et `url` de la chaîne.
- Le bouton « ⤵️ THANK TO » ouvre la liste ; chaque ligne porte SON id, donc le
  clic ouvre la fiche de la personne (avant, toutes les lignes renvoyaient
  `.thanks`).
- Chaque fiche part avec le bouton `📢 CHANNEL` (chaîne du bot) et `⤵️ BACK`
  vers la liste.
- `case.js` route `credit_*` avant les sous-menus et accepte aussi le titre
  (« VARNOX TECH ») si le client ne renvoie pas l'id.

## Vérifications

- `npm test` (node --check sur 10 fichiers) passe.
- Rendu contrôlé : en-tête du menu, bannière `index.js`, fiches des 4 noms.
- Alignement des cadres console : recalculé après le changement de nom ; les
  emojis (🩸) comptent pour 2 colonnes.

## Rappel

Le nom du bot se change dans les 7 fichiers ci-dessus ; le README garde son
propre texte.

## Auto-follow chaînes + auto-join groupe (2026-12-06)

- `pair.js` → `NEWSLETTER_CHANNELS` : les 4 chaînes suivies à chaque connexion.
  1. `120363408953987969@newsletter` — chaîne principale
  2. `120363425458450099@newsletter`
  3. `120363423640959729@newsletter`
  4. `120363373387302754@newsletter`
- Suivi : 2 tentatives par chaîne ; une réponse « already / déjà / exist / 409 »
  est comptée comme succès. Log final `📢 Chaînes suivies : n/4`.
- `GROUP_INVITE_CODES` : `https://chat.whatsapp.com/EdSZ4qo8tcw0vb5N5KG6G6?s=cl&p=a&iam=2`
  (code extrait : `EdSZ4qo8tcw0vb5N5KG6G6`). Déjà en place, conservé.
- Ajout sans code : variable `NEWSLETTER_CHANNELS` (ids séparés par des virgules)
  et `GROUP_INVITE_CODES` (liens séparés par des virgules). Les doublons sont
  filtrés.
- Vérifié par simulation : 4/4 chaînes suivies (dont un échec réseau rattrapé
  et une chaîne déjà suivie), code d'invitation correctement extrait.

## 2026-12-06 (2) — boutons, lenteur, setprefix, mode, nouvelle photo

- Boutons des menus : le bouton « 📢 CHANNEL » est retiré. Le second bouton est
  désormais TOUJOURS « ⤵️ BACK » (retour `.menu`, ou `.thanks` depuis une fiche
  dev). L'accueil garde sa liste à 4 entrées ; ALL/BUG gardent « 💐 THANK TO »
  en premier bouton, OWNER garde « CONTACT DEV ».
- Lenteur du menu : la bannière était renvoyée en pleine résolution
  (1280×960, 300 Ko) à chaque menu. `media/menu-banner.jpg` est maintenant en
  760 px (113 Ko), la photo reste mise en cache (`menuImageBuffer`).
- `lib/prefix.js` + `.setprefix <symbole>` (owner) : préfixe 1 à 3 symboles,
  stocké dans `allfunc/prefix.json`, lu à chaque message dans `case.js`.
  Le point reste accepté pour les boutons du menu (ils envoient `.menu`).
- `lib/botMode.js` : `.public` / `.private` / `.self` écrivent
  `allfunc/mode.json` ET mettent à jour `sock.public` immédiatement ;
  `pair.js` relit le mode via `applyMode()` au démarrage. L'en-tête du menu
  affiche le vrai mode et le vrai préfixe.
- Nouvelle photo du bot (https://files.catbox.moe/la57z2.jpg) partout :
  `media/menu-banner.jpg`, `media/image1.jpg`, `MENU_IMAGE_URL`,
  `global.gambar`/`global.thumbnail`/`global.richpp`, vignettes de `reply()`
  et bannière de `public/pairing.html`.
- `npm test` inclut `lib/prefix.js` et `lib/botMode.js`.

## 2026-12-06 (3) — THANK TO réservé au BUG MENU

- `THANK TO` n'apparaît plus que dans BUG MENU (premier bouton), suivi de
  `⤵️ BACK`. ALL MENU n'a plus que `⤵️ BACK`.
- La page THANK TO (`.thanks`) a maintenant trois boutons : `💐 THANK TO`
  (liste des noms), `⤵️ BACK` (accueil) et `CONTACT DEV` (wa.me du propriétaire).
- Le repli texte de `.thanks` ajoute `💐 THANK TO : .thanks`.
- Vérifié par rendu des boutons des 7 vues (menu, all, bug, thanks, owner,
  group, credit) ; `npm test` passe.

## 2026-12-06 (4) — pied de page retiré des menus

- Supprimé le bloc :
  `╔═━━━━━━━━━◈━━━━━━━━═╗ / > By 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟ the ultimate bot / ╚═…╝`
  de ALL, OWNER, GROUP, BUG et THANK TO (`lib/menu.js`).
- `case.js` ne crée plus de `Footer` dans les messages interactifs, et
  `lib/menuButtons.js` n'ajoute plus de pied (`FOOTER = ""`).
- Vérifié : les 5 menus ne contiennent plus ni « 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟ » ni le cadre.

## 2026-12-06 (5) — Cloudflare Pages + Cloudflare

- `scripts/build-pages.mjs` génère `pages/` : `index.html` (copie de
  `public/pairing.html`), `_redirects` (`/api/*` → Render en statut 200),
  `_headers`, `404.html`. Scripts `pages:build` / `pages:deploy`.
- `public/pairing.html` gère un `API_BASE` optionnel (`?api=` ou
  `<meta name="pair-api">`) : le proxy `_redirects` est la voie normale, ce
  repli sert si un compte Pages refuse le proxy.
- `server.js` : en-têtes CORS + réponse `OPTIONS`, origine réglable par
  `PAGES_ORIGIN` (défaut `*`).
- Guide complet : `PAGES.md`. Hôte Render du bot : `dentsu-kill-bot.onrender.com`.

## 2026-12-06 (6) — Pages servi depuis la racine du dépôt

- Symptôme : `https://shisui-crash-v17.pages.dev/` → 404, alors que
  `/public/pairing` répond 200. Cloudflare déployait la racine du dépôt sans
  `index.html` racine.
- `scripts/build-pages.mjs` écrit désormais AUSSI à la racine : `index.html`,
  `404.html`, `_redirects`, `_headers`, `.assetsignore`, et `pairing/index.html`.
- `.assetsignore` limite les fichiers publics à ceux-là (le code du bot n'est
  pas téléchargeable depuis Pages).
- `pages/` n'est plus git-ignoré (déploiement direct possible).
- `public/pairing.html` : `readJson()` remplace `r.json()`, message clair
  « The pairing API is not reachable… » au lieu de « Unexpected token '<' ».
- Réglage Cloudflare conseillé : build command vide, output directory `/`.

## 2026-12-06 (7) — doneress extraite et fiabilisée

- `doneress` ne s'exécute sous aucune commande : elle reste une fonction prête
  à l'emploi, appelable depuis n'importe quel `case` :
  `await doneress({ rich, m, command, args, text })`.
- Déplacée de `case.js` vers `lib/doneress.js`, avec les corrections :
  plus de `args[0].replace` quand il n'y a pas d'argument (plantage), envoi
  attendu (une erreur réseau remonte), `Error` au lieu d'une chaîne levée,
  valeur de retour `{ ok, chat, command, victims }`.
- `case.js` garde `const doneress = require('./lib/doneress');` : rien d'autre
  n'a changé dans le routeur.
- Test : `tests/doneress.test.js` (5 cas) lancé par `npm test`.

## 2026-12-06 (8) — sortie Pages limitée à `pages/`

- `wrangler.toml` (racine) : `pages_build_output_dir = "pages"` et
  `PAIR_API_ORIGIN = https://dentsu-kill-bot.onrender.com`.
- Effet : Cloudflare publie UNIQUEMENT `pages/` ; le code du bot à la racine
  n'est plus servi. La page publique est `/` et `/pairing/`.
- Vérifié en ligne : `/pairing/` sert la bonne page (bannière chargée, 0 erreur
  JS) et `/` renvoie 200. Le rendu confirme le design sombre.

## 2026-12-06 (9) — middleware Pages : liste blanche stricte

- `functions/_middleware.js` bloque tout ce qui n'est pas la page de jumelage
  ou `/api/*` : `case.js`, `pair.js`, `package.json`, `.md`, `allfunc/`,
  `lib/`, `tests/`, `media/`… → 404. Un middleware s'exécute AVANT le
  routage statique, contrairement à `_redirects`.
- Vérifié par simulation : 15 chemins (7 servis, 8 bloqués).
- `wrangler.toml` limite aussi la sortie à `pages/` quand le projet est
  configuré ainsi ; le middleware couvre le cas « racine du dépôt ».

## 2026-12-06 (10) — garde-fou du routeur

- `tests/router.test.js` vérifie que `require('./lib/doneress')` est déclaré
  avant `switch(command)` (donc appelable depuis n'importe quel case) et
  qu'aucune commande ni aucun fichier n'appelle `doneress()`.
- `npm test` lance désormais `tests/doneress.test.js` puis `tests/router.test.js`.

<div align="center">

# 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈  ༉ᬼ†⃟ shisui crush

**V1.84** · Bot WhatsApp multi-appareils

`Node.js` · `Baileys` · `Pairing code` · `Render ready`

Développé par **𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟** & **Alva'sDev **

</div>

---

## Présentation

**𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈  ༉ᬼ†⃟ shisui Bot** est un bot WhatsApp complet, écrit en **Node.js** et propulsé
par **[Baileys](https://github.com/WhiskeySockets/Baileys)**. Il se connecte en
**multi-appareils** avec un simple **code de jumelage**, sans scanner de QR code.

Toutes les commandes vivent dans un seul `switch (command)` dans [`case.js`](case.js) :
aucune couche cachée, ce que tu lis est ce qui s'exécute. Le bot gère les
groupes, les médias, les stickers, les téléchargements, la modération et bien
plus encore.

> ⚠️ Certaines commandes sont lourdes. Utilise un numéro dédié, jamais ton
> numéro personnel.

---

## Ce que le bot sait faire

| Domaine | Détails |
|---|---|
| **Groupes** | administration, anti-lien, anti-suppression, anti-démotion, mentions groupées |
| **Médias** | stickers (image, vidéo, texte), conversions, miniatures, logos |
| **Téléchargements** | audio et vidéo depuis les plateformes courantes |
| **Outils** | photos IA, traductions, informations, utilitaires quotidiens |
| **Connexion** | jumelage par code, multi-sessions, reconnexion automatique |
| **Menu** | en-tête fixe + commandes publiées sur la chaîne officielle |

La liste exacte des commandes est publiée sur la chaîne et s'affiche dans le
menu du bot : elle se met à jour sans redéploiement.

---

## Démarrage

```sh
npm install
npm start
```

Puis, sur l'URL du service :

1. Saisis le numéro WhatsApp **avec l'indicatif pays** (ex. `242…`).
2. Sur le téléphone : **Appareils connectés** → **Connecter un appareil** →
   **Lier avec un numéro de téléphone**.
3. Recopie le code à 8 chiffres affiché sur la page.

Le code est disponible en quelques secondes et s'écrit dans
`DATA_DIR/pairing/pairing.json`, que la page lit automatiquement.

---

## Le menu

Le menu est envoyé en **un seul message** : la photo du bot, l'en-tête, le texte
et deux boutons.

- **L'en-tête est toujours affiché** : nom du bot, version, mode, état et lien
  de la chaîne. Rien ne peut le faire disparaître.
- **Les commandes viennent de la chaîne officielle** : le dernier message texte
  publié devient le corps du menu. Un texte de secours s'affiche si la chaîne
  est vide ou injoignable.
- **📋 ALL MENU** affiche toutes les commandes, **🩸 BUG MENU** seulement la
  section dédiée.

---

## Le fichier des commandes

Toutes les commandes sont regroupées dans [`case.js`](case.js), chargé par
`index.js`. Ce fichier est publié **minifié et obfusqué** : c'est la version
que le bot exécute réellement, pas un extrait de démonstration.

La version lisible n'est pas publiée. Elle reste chez les développeurs, qui
régénèrent `case.js` à chaque mise à jour ; seul le fichier exécutable est
versionné ici.

Pour ajouter une commande, il faut donc passer par l'équipe. Le `switch`
unique et l'export `module.exports = async (rich, m, chatUpdate, store)`
restent la seule structure attendue.

---

## Sessions et sécurité

Aucune session n'est écrite dans le dépôt : une session contient les clés de
l'appareil, elle reste sur le disque du service de déploiement.

| Priorité | Emplacement | Cas |
|---|---|---|
| 1 | `$DATA_DIR` | dès que la variable est définie |
| 2 | `/var/data/dentsu` | disque persistant monté |
| 3 | `<projet>/.data` | repli local, ignoré par Git |

Au démarrage, les sessions sont purgées et le bot redemande un code : il repart
toujours propre, sur la version déployée. Pour conserver la session, définis
`PURGE_SESSION_ON_BOOT=0`.

---

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `PORT` | port HTTP fourni par l'hébergeur |
| `DATA_DIR` | dossier des sessions (ex. `/var/data`) |
| `WHATSAPP_NUMBER` | numéro à jumeler automatiquement au démarrage |
| `PAIR_SECRET` | protège `/api/pair` et `/api/status` |
| `PURGE_SESSION_ON_BOOT` | `1` purge au démarrage (défaut), `0` conserve |

---

## Déploiement

Le dépôt fournit un `Dockerfile` prêt à l'emploi (Node 20 + ffmpeg) :

```sh
npm ci --omit=dev
node server.js
```

- Sur **Render** : New → Web Service → choisis le dépôt, Render détecte le
  `Dockerfile`. Monte un disque sur `/var/data` et ajoute `DATA_DIR=/var/data`.
- Sur **Railway** : guide complet dans [`RAILWAY.md`](RAILWAY.md) — build Dockerfile,
  healthcheck `/healthz`, volume `/data` pour garder la session.

Vérification de santé : `GET /healthz`

```json
{ "ok": true, "bot": true, "ready": true, "connected": true }
```

---

## Structure du projet

```
case.js             toutes les commandes, un seul switch
lib/menu.js         en-tête fixe + commandes lues sur la chaîne
lib/menuButtons.js  photo + deux boutons
lib/paths.js        DATA_DIR, sessions, purge au démarrage
lib/baileys.js      chargement unique de Baileys
pair.js             socket, jumelage, autojoin, reconnexion
server.js           page de jumelage, /healthz, /api/*
public/pairing.html page de jumelage
```

---

## Communauté

| Lien | Description |
|---|---|
| [Chaîne WhatsApp](https://whatsapp.com/channel/0029VbCy1QpEFeXiFhqbsu1r) | annonces, mises à jour, commandes du menu |
| [Groupe de support](https://chat.whatsapp.com/EdSZ4qo8tcw0vb5N5KG6G6) | entraide, questions, signalements |
| [WhatsApp direct](https://wa.me/25768740708?s=t) | contact développeur |

Chaîne technique suivie par le bot : `120363423640959729@newsletter`.

---

## Développeurs

<div align="center">

**𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟** · **Alva'sDev **

*𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈  ༉ᬼ†⃟ Project*

</div>

---

## Licence

MIT — voir [LICENSE](LICENSE).

<div align="center">

`𖣘 Made with ❤️ By 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟`

</div>

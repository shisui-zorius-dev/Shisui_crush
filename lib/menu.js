/*
 * Menus du bot.
 *
 * Le contenu des menus est FIXE : il est écrit ici, tel que validé par le
 * propriétaire. Rien n'est reconstruit à partir de la chaîne WhatsApp, donc
 * aucune commande ne peut disparaître ou changer de place.
 *
 * Cinq textes :
 *   - `buildIntro`      : l'accueil (photo + liste à 4 entrées) ;
 *   - `buildAllMenu`    : toutes les sections d'un coup + remerciements ;
 *   - `buildBugMenu`    : uniquement les commandes bug ;
 *   - `buildOwnerMenu`  : uniquement les commandes owner ;
 *   - `buildGroupMenu`  : uniquement les commandes groupe.
 *
 * Tous les menus partent avec la MÊME photo, y compris le premier.
 */
const MENU_BOT_NAME = "𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈  ༉ᬼ†⃟";
const BOT_NAME = "𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈  ༉ᬼ†⃟";
const BOT_VERSION = "V17.0";
const NEWSLETTER_JID = "120363423640959729@newsletter";
const NEWSLETTER_URL = "https://whatsapp.com/channel/0029VbCy1QpEFeXiFhqbsu1r";
const OWNER_NUMBER = "25768740708";

// Photo des menus. Elle part avec TOUS les menus, accueil compris.
//
// L'image est EMBARQUÉE dans le dépôt (`media/menu-banner.jpg`) : c'est le
// chemin le plus fiable. Un hébergement d'images peut tomber ou être bloqué
// depuis certains serveurs, et dans ce cas le menu partait sans photo.
// Le téléchargement ne sert plus que de secours.
const fs = require("fs");
const path = require("path");

const MENU_IMAGE_URL = "https://files.catbox.moe/la57z2.jpg";
const MENU_IMAGE_FILE = path.join(__dirname, "..", "media", "menu-banner.jpg");
let menuImageBuffer = null;
let menuImageLoading = null;

function readLocalImage() {
  try {
    if (!fs.existsSync(MENU_IMAGE_FILE)) return null;
    const buffer = fs.readFileSync(MENU_IMAGE_FILE);
    if (!buffer.length) return null;
    return buffer;
  } catch (error) {
    console.log(`[menu] image locale illisible : ${error?.message || error}`);
    return null;
  }
}

function loadMenuImage() {
  if (menuImageBuffer) return Promise.resolve(menuImageBuffer);
  if (menuImageLoading) return menuImageLoading;
  menuImageLoading = (async () => {
    // 1) le fichier du dépôt, toujours disponible ;
    const local = readLocalImage();
    if (local) {
      menuImageBuffer = local;
      console.log(`[menu] photo locale (${Math.round(local.length / 1024)} Ko)`);
      return local;
    }
    // 2) sinon seulement, le téléchargement.
    try {
      const res = await fetch(MENU_IMAGE_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      if (!buffer.length) throw new Error("image vide");
      menuImageBuffer = buffer;
      console.log(`[menu] photo téléchargée (${Math.round(buffer.length / 1024)} Ko)`);
      return buffer;
    } catch (error) {
      console.log(`[menu] photo indisponible : ${error?.message || error}`);
      menuImageLoading = null;
      return null;
    }
  })();
  return menuImageLoading;
}

// Limite d'un corps de message interactif WhatsApp.
const BODY_LIMIT = 1024;

// Les neuf noms du menu bug. Ce sont des TEXTES de menu : ils n'ont pas
// besoin d'exister dans le switch pour s'afficher.
// Les commandes bug, groupées par plateforme. `.bugmenu` propose d'abord le
// choix Android / iPhone ; chaque choix ouvre SA liste.
const BUG_PLATFORMS = [
  {
    id: "android",
    label: "📱 Android",
    menu: ".bugandroid",
    description: "protocolzero · blank-ish · ghost-hard…",
    commands: [
      "protocolzero",
      "blank-ish",
      "ghost-hard",
      "delayghost",
      "killandro",
      "forceclose",
      "invisible",
    ],
  },
  {
    id: "iphone",
    label: "🍏 iPhone",
    menu: ".bugiphone",
    description: "freezer-ui · ios-killer · nightmare…",
    commands: [
      "freezer-ui",
      "ios-killer",
      "nightmare",
      "ios-crash",
      "ghostuis",
      "appleios",
      "null-uis",
    ],
  },
];

const BUG_COMMANDS = BUG_PLATFORMS.flatMap((p) => p.commands);

// Remerciements affichés par le bouton « ⤵️ THANK TO ».
//
// Chaque nom est une ENTRÉE de liste : en cliquant dessus, l'utilisateur
// reçoit la page de présentation de cette personne (texte ci-dessous + bouton
// qui mène à la chaîne). Le texte est figé ici, il ne mentionne aucune
// commande du bot : ces noms sont des développeurs remerciés, pas des bugs.
//
// `id` est la commande renvoyée par le clic (un par personne) ; `url` est la
// chaîne à ouvrir en bas de sa page (chaîne publique du bot par défaut).
const CHANNEL_URL = NEWSLETTER_URL;

const CREDIT_FOOTER = "> By 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟/Alva'sDev ";

const THANKS = [
  {
    id: ".credit_varnox",
    name: "VARNOX TECH",
    role: "friend Ko-Dev",
    icon: "🛠️",
    url: CHANNEL_URL,
    text: [
      "VARNOX TECH is my Ko-Dev friend, a pro dev (no dev dares to rival him, he is far ahead). Keep going, big thanks.",
      "",
      CREDIT_FOOTER,
    ].join("\n"),
  },
  {
    id: ".credit_cid",
    name: "CID ERROR 404",
    role: "support",
    icon: "🛰️",
    url: CHANNEL_URL,
    text: [
      "CID ERROR 404 is a pro dev, he knows a lot of jailbreak methods and how to get every Termux tool (a kind and skilled bro). Thanks to him.",
      "",
      CREDIT_FOOTER,
    ].join("\n"),
  },
  {
    id: ".credit_trashcore",
    name: "TRASHCORE",
    role: "baileys code",
    icon: "🧬",
    url: CHANNEL_URL,
    text: [
      "TRASHCORE is a pro dev he code all sc bot, je knows how to get all domain and have a own web API and automation bot  ( un pro dev ) thank to tennor mods",
      "",
      "> By 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟/Alva'sDev",
    ].join("\n"),
  },
  {
    id: ".credit_limule",
    name: "LIMULE HUNUGERA",
    role: "Ko-Dev",
    icon: "🔥",
    url: CHANNEL_URL,
    text: [
      "LIMULE HUNUGERA is half a god of tech, he knows every method to get tools and code, he stays silent (a pro dev, my master, I am far from rivalling him). Thanks to him.",
      "",
      CREDIT_FOOTER,
    ].join("\n"),
  },
];

// Retrouve la fiche remerciement correspondant à un id de liste.
// Accepte l'id tel qu'il est écrit dans la liste (`.credit_varnox`) comme le
// nom de commande reçu par le routeur, sans le préfixe (`credit_varnox`).
function findCredit(id) {
  const raw = String(id || "").trim().toLowerCase().replace(/^\./, "");
  if (!raw) return null;
  const key = raw.replace(/[\s_-]+/g, "");
  return (
    THANKS.find((person) => person.id.toLowerCase().replace(/^\./, "") === raw) ||
    // Certains clients renvoient le TITRE de la ligne au lieu de l'id :
    // « VARNOX TECH » doit ouvrir la même fiche que `.credit_varnox`.
    THANKS.find((person) => person.name.toLowerCase().replace(/[\s_-]+/g, "") === key) ||
    null
  );
}

const SEP = "╔═━━━━━━━━━◈━━━━━━━━═╗";
const FOOTER_LINE = "> By 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟ the ultimate bot";
const SEP_BOTTOM = "╚═━━━━━━━━━◈━━━━━━━━═╝";

const FOOTER = [SEP, FOOTER_LINE, SEP_BOTTOM].join("\n");

// Tête commune aux quatre sous-menus.
function buildHeader({ pushName } = {}) {
  const user = String(pushName || "").trim() || "—";
  // Mode et préfixe réels, lus directement dans allfunc/ (pas de module en plus).
  const modeLabel = (() => {
    try {
      const saved = JSON.parse(fs.readFileSync(require("path").join(__dirname, "..", "allfunc", "mode.json"), "utf8"));
      return saved.mode === "self" ? "SELF" : "PUBLIC";
    } catch (_) {
      return "PUBLIC";
    }
  })();
  const prefixLabel = (() => {
    try {
      const saved = JSON.parse(fs.readFileSync(require("path").join(__dirname, "..", "allfunc", "prefix.json"), "utf8"));
      return (saved && saved.prefix) || ".";
    } catch (_) {
      return ".";
    }
  })();
  return [
    "┌ ❏",
    `┃ *BotName:* ${MENU_BOT_NAME}`,
    `┃ *Version:* ${BOT_VERSION}`,
    `┃ *Mode :* ${modeLabel}`,
    `┃ *Prefix :* ${prefixLabel}`,
    "┃ *State :* Connected ✅",
    "┃ *Developer :* 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟ Tech",
    `┃ *User :* ${user}`,
    "└ ❏",
  ].join("\n");
}

// Un seul symbole devant CHAQUE commande du menu : 𖤍
// (demande explicite : il remplace les emojis qui variaient selon la commande).
const CMD_SYMBOL = "𖤍";

// Ancienne table d'emojis par commande, conservée uniquement pour référence :
// elle n'est plus utilisée, toutes les lignes passent par CMD_SYMBOL.
const CMD_EMOJI = {};

// Une commande de menu : symbole, préfixe demandé, puis le nom.
function CMD(name) {
  return `${CMD_SYMBOL}  ${name}`;
}
const SECTION = (title) => `──⧼ # ${title}`;

/*
 * ACCUEIL — première chose envoyée par `.menu`.
 * Texte exact, photo, puis une liste à 4 entrées.
 */
function buildIntro() {
  return [
    "*HI, THIS THE BUG BOT 🩸 USES BAILEYS*",
    "",
    "这是一个用 Node.js 编写、基于 Baileys 引擎的多设备 WhatsApp 机器人。它通过 8 位数代码配对🩸，管理群组、媒体、贴纸和下载。无需扫描二维码。这是一个免费的、功能强大的 WhatsApp 机器人，由我编写🦠。",
    "",
    "𝗖𝗹𝗶𝗰𝗸 𝘁𝗼 𝗰𝗵𝗼𝗼𝘀𝗲 𝗮 𝗺𝗲𝗻𝘂 👇🏾",
    "",
    "dentsubug.pages.dev",
  ].join("\n");
}

// Sections réutilisées par ALL MENU et par les sous-menus.
function ownerLines() {
  return [
    SECTION("𝗢𝗪𝗡𝗘𝗥 𝗠𝗘𝗡𝗨 👤"),
    "",
    CMD("addprem"),
    CMD("addown"),
    CMD("delprem "),
    CMD("delown"),
    CMD("public"),
    CMD("private "),
    CMD("self"),
    CMD("setprefix !"),
    CMD("ban"),
    CMD("block"),
  ].join("\n");
}

function groupLines() {
  return [
    SECTION("𝗚𝗥𝗢𝗨𝗣 𝗠𝗘𝗡𝗨 👥"),
    CMD("antilink on/off"),
    CMD("hidetag "),
    CMD("tag"),
    CMD("cekidch"),
    CMD("idch"),
    CMD("dev"),
    CMD("mute"),
    CMD("open "),
    CMD("hijack"),
    CMD("logo"),
    CMD("stiker"),
  ].join("\n");
}

function connectLines() {
  return [
    SECTION("𝗖𝗢𝗡𝗡𝗘𝗖𝗧 𝗠𝗘𝗡𝗨 🩴"),
    CMD("pair"),
    CMD("bot"),
    CMD("connect"),
  ].join("\n");
}

// Dans ALL MENU les noms bug portent « 242xxx ».
function bugAllLines() {
  return [
    SECTION("𝗕𝗨𝗚 𝗠𝗘𝗡𝗨 🩸"),
    ...BUG_COMMANDS.map((name) => CMD(`${name} 242xxx`)),
  ].join("\n");
}

// Suffixe de chaque commande bug dans son menu de plateforme.
const BUG_SUFFIX = {
  "protocolzero": "242xxxxx",
  "blank-ish": "242xxxx",
  "ghost-hard": "242xxxxx",
  "delayghost": "242xxxxx",
  "killandro": "242xxxxx",
  "forceclose": "242xxxxx",
  "invisible": "242xxxxx",
  "freezer-ui": "242xxxxx",
  "ios-killer": "242xxxxx",
  "nightmare": "242xxxxx",
  "ios-crash": "242xxxxx",
  "ghostuis": "242xxxxx",
  "appleios": "242xxxxx",
  "null-uis": "242xxxxx",
};

function platformById(id) {
  return BUG_PLATFORMS.find((p) => p.id === id) || null;
}

// Menu d'une plateforme : ses commandes, avec leur suffixe.
function buildPlatformMenu(id, { pushName } = {}) {
  const platform = platformById(id);
  if (!platform) return buildBugMenu({ pushName });
  return [
    buildHeader({ pushName }),
    "",
    SECTION(`𝗕𝗨𝗚 𝗠𝗘𝗡𝗨 ${platform.label}`),
    "",
    ...platform.commands.map((name) => CMD(`${name} ${BUG_SUFFIX[name] || "242xxxxx"}`)),
  ].join("\n");
}

// Le bug menu lui-même : les commandes sont derrière le choix de plateforme,
// donc on n'affiche ici que l'invite et les deux boutons (voir menuButtons).
// L'en-tête (BotName, Version…) est ajouté UNE SEULE FOIS par buildBugMenu :
// il ne doit pas être répété ici.
function bugOnlyLines() {
  return [
    SECTION("𝗕𝗨𝗚 𝗠𝗘𝗡𝗨 🦠"),
    "",
    "🩸  𝗖𝗵𝗼𝗼𝘀𝗲 𝗮 𝗽𝗹𝗮𝘁𝗳𝗼𝗿𝗺 : Android ou iPhone.",
    "",
    "dentsubug.pages.dev",
  ].join("\n");
}

// ALL MENU : tout, dans l'ordre demandé, sans rien retirer.
function buildAllMenu({ pushName } = {}) {
  return [
    buildHeader({ pushName }),
    "",
    ownerLines(),
    "",
    groupLines(),
    "",
    connectLines(),
    "",
    bugAllLines(),
  ].join("\n");
}

// Plus de bloc « By 𒋲ᬼ𝕄𝐫 ⃟𝐒𝐇𝐈𝐒𝐔𝐈 𝐙𝐎𝐑𝐈𝐔𝐒 ༉ᬼ†⃟ the ultimate bot » en bas des menus.
function buildOwnerMenu({ pushName } = {}) {
  return [buildHeader({ pushName }), "", ownerLines()].join("\n");
}

function buildGroupMenu({ pushName } = {}) {
  return [buildHeader({ pushName }), "", groupLines()].join("\n");
}

function buildBugMenu({ pushName } = {}) {
  return [buildHeader({ pushName }), "", bugOnlyLines()].join("\n");
}

// Sommaire des remerciements, déployé par le bouton « ⤵️ THANK TO ».
// Chaque nom est cliquable dans la liste : il ouvre sa propre page.
function buildThanks({ pushName } = {}) {
  const line = (t) => `${t.icon} *${t.name}*` + (t.role ? `\n   ┃ ⤷ _${t.role}_` : "");
  return [
    buildHeader({ pushName }),
    "",
    "──⧼ # 𝗧𝗛𝗔𝗡𝗞 𝗧𝗢 💐",
    "",
    "𖤍  *Special thanks to the builders*",
    "",
    ...THANKS.map(line),
    "",
    "❖  Tap a name to see their intro.",
  ].join("\n");
}

// Page d'une seule personne : son texte exact, rien d'ajouté.
function buildCredit(id, { pushName } = {}) {
  const person = findCredit(id) || THANKS[0];
  return person.text;
}

// Conserve ce qui précède pour le reste du code.
function buildIntroLegacy() {
  return buildIntro();
}

function buildFooter() {
  return FOOTER;
}

function tidy(text) {
  return String(text || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function composeMenu({ commandsText } = {}) {
  const text = tidy(commandsText) || FALLBACK_COMMANDS;
  const { text: body, truncated } = clamp(text);
  return { text: body, truncated, usedFallback: !tidy(commandsText) };
}

function clamp(text, limit = BODY_LIMIT) {
  if (text.length <= limit) return { text, truncated: false };
  const cut = text.slice(0, limit - 1);
  const lastBreak = cut.lastIndexOf("\n");
  const safe = lastBreak > limit * 0.5 ? cut.slice(0, lastBreak) : cut;
  return { text: `${safe.trimEnd()}\n…`, truncated: true };
}

function extractText(message) {
  if (!message) return "";
  const inner =
    message.viewOnceMessage?.message ||
    message.viewOnceMessageV2?.message ||
    message.ephemeralMessage?.message ||
    message;
  const candidates = [
    inner.conversation,
    inner.extendedTextMessage?.text,
    inner.imageMessage?.caption,
    inner.videoMessage?.caption,
    inner.documentMessage?.caption,
  ];
  return candidates.find((value) => typeof value === "string" && value.trim()) || "";
}

// Ancien repli, gardé pour les imports existants.
const FALLBACK_COMMANDS = [
  "🩸 BUG MENU",
  ...BUG_COMMANDS.map((name) => CMD(name)),
].join("\n");

async function fetchCommandsFromChannel() {
  return "";
}

function extractSection() {
  return "";
}

module.exports = {
  MENU_BOT_NAME,
  BOT_NAME,
  BOT_VERSION,
  NEWSLETTER_JID,
  NEWSLETTER_URL,
  OWNER_NUMBER,
  BODY_LIMIT,
  MENU_IMAGE_URL,
  BUG_PLATFORMS,
  BUG_SUFFIX,
  buildPlatformMenu,
  BUG_COMMANDS,
  THANKS,
  CHANNEL_URL,
  FOOTER,
  FALLBACK_COMMANDS,
  buildIntro,
  buildIntroLegacy,
  buildHeader,
  buildFooter,
  buildAllMenu,
  buildBugMenu,
  buildOwnerMenu,
  buildGroupMenu,
  buildThanks,
  buildCredit,
  findCredit,
  composeMenu,
  extractText,
  fetchCommandsFromChannel,
  loadMenuImage,
  extractSection,
  clamp,
  tidy,
};

/*
 * Messages interactifs des menus.
 *
 * Chaque menu part avec la photo en en-tête (accueil compris) et ses propres
 * boutons en bas :
 *
 *   - ACCUEIL    : liste à sélection unique, 4 entrées (OWNER / ALL / BUG /
 *                  GROUP). C'est le seul menu avec cette liste de choix.
 *   - BUG MENU   : « 💐 THANK TO » puis « ⤵️ BACK ». C'est le SEUL menu qui
 *                  propose THANK TO.
 *   - THANK TO   : « 💐 THANK TO » (choix du nom), « ⤵️ BACK » et
 *                  « CONTACT DEV ».
 *   - OWNER MENU : « CONTACT DEV » (wa.me) puis « ⤵️ BACK ».
 *   - ALL MENU   : « ⤵️ BACK ».
 *   - GROUP MENU : « ⤵️ BACK ».
 *   - FICHE DEV  : « ⤵️ BACK » (retour aux remerciements).
 *
 * Le bouton « 📢 CHANNEL » a été retiré : le second bouton de chaque menu est
 * toujours « ⤵️ BACK », qui ramène à l'accueil ou aux remerciements.
 */
// Le pied de page des messages interactifs est retiré (demande explicite).
const FOOTER = "";

const BACK_BUTTON_TEXT = "⤵️ BACK";
const THANK_BUTTON_TEXT = "⤵️ THANK TO";
const THANK_BUTTON_TITLE = "💐 THANK TO";
const CONTACT_BUTTON_TEXT = "CONTACT DEV";
const PLATFORM_BUTTON_TEXT = "📲 𝗖𝗛𝗢𝗢𝗦𝗘 𝗣𝗟𝗔𝗧𝗙𝗢𝗥𝗠";
const PLATFORM_BUTTON_TITLE = "🩸 ANDROID OR IPHONE";
const INTRO_BUTTON_TEXT = "📋 𝗖𝗟𝗜𝗖𝗞 𝗧𝗢 𝗖𝗛𝗢𝗢𝗦𝗘 𝗔 𝗠𝗘𝗡𝗨";
const INTRO_BUTTON_TITLE = "🩸 𝗖𝗛𝗢𝗢𝗦𝗘 𝗔 𝗠𝗘𝗡𝗨";

// Les 4 entrées de l'accueil. `id` est la commande renvoyée au bot.
const INTRO_ROWS = [
  {
    id: ".ownermenu",
    title: "👤 OWNER MENU",
    description: "addprem · public · self · ban…",
  },
  {
    id: ".allmenu",
    title: "📋 ALL MENU",
    description: "toutes les commandes d'un coup",
  },
  {
    id: ".bugmenu",
    title: "🦠 BUG MENU",
    description: "protocolzero · blank-ish · ghost-hard…",
  },
  {
    id: ".groupmenu",
    title: "👥 GROUP MENU",
    description: "antilink · tag · hidetag · open…",
  },
];

const WA_INTERACTIVE_BODY_LIMIT = 1024;

function quickReplyButton(text, id) {
  return {
    name: "quick_reply",
    buttonParamsJson: JSON.stringify({ display_text: text, id }),
  };
}

// Bouton qui ouvre une liste à sélection unique.
function singleSelectButton(text, { title, sections }) {
  return {
    name: "single_select",
    buttonParamsJson: JSON.stringify({ title, sections }),
  };
}

// Bouton qui ouvre un lien (chaîne, wa.me…).
function urlButton(text, url) {
  return {
    name: "cta_url",
    buttonParamsJson: JSON.stringify({
      display_text: text,
      url,
      merchant_url: url,
    }),
  };
}

function buildInteractive({ body, imageMessage, buttons, title = "" }) {
  const header = imageMessage
    ? { title, hasMediaAttachment: true, imageMessage }
    : { title, hasMediaAttachment: false };
  const interactiveMessage = {
    header,
    body: { text: body },
    nativeFlowMessage: { buttons },
  };
  if (FOOTER) interactiveMessage.footer = { text: FOOTER };
  return {
    footer: FOOTER,
    bodyTooLong: body.length > WA_INTERACTIVE_BODY_LIMIT,
    interactiveMessage,
  };
}

/*
 * ACCUEIL : photo + texte + UNE liste à 4 entrées.
 * La photo passe comme les autres menus : c'est le même `headerImage`.
 */
function buildIntroButtons({ introBody, headerImage, thanksSections } = {}) {
  const body = String(introBody || "").trim() || "Hi, this bot uses Baileys.";
  const image = headerImage?.imageMessage || headerImage || null;
  const buttons = [
    singleSelectButton(INTRO_BUTTON_TEXT, {
      title: INTRO_BUTTON_TITLE,
      sections: [{ title: "🩸 MENUS", rows: INTRO_ROWS }],
    }),
  ];
  return buildInteractive({ body, imageMessage: image, buttons });
}

// Lignes de la liste « THANK TO » : une entrée par personne remerciée.
// Chaque ligne porte SON id (`.credit_varnox`, `.credit_cid`…) : le clic
// ouvre la fiche de cette personne, plus la page générique `.thanks`.
function thanksRows(thanks) {
  return (thanks || []).map((person) => ({
    id: person.id || ".thanks",
    title: person.name,
    description: person.role ? `Merci · ${person.role}` : "Merci !",
  }));
}

// Entrées du choix de plateforme : chaque ligne renvoie sa commande de menu.
function platformRows() {
  return [
    { id: ".bugandroid", title: "📱 Android", description: "protocolzero · blank-ish · killandro…" },
    { id: ".bugiphone", title: "🍏 iPhone", description: "freezer-ui · ios-killer · appleios…" },
  ];
}

/*
 * Sous-menus : photo + texte + boutons du bas.
 * `mode` : "all" | "bug" | "platform" | "thanks" | "owner" | "group" | "credit".
 */
function buildMenuButtons({
  menuBody,
  headerImage,
  mode = "all",
  thanks = [],
  ownerUrl,
} = {}) {
  const body = String(menuBody || "").trim() || "Choose an option 👇";
  const image = headerImage?.imageMessage || headerImage || null;
  const buttons = [];

  const thankListButton = () =>
    singleSelectButton(THANK_BUTTON_TEXT, {
      title: THANK_BUTTON_TITLE,
      sections: [{ title: "💐 THANK TO", rows: thanksRows(thanks) }],
    });

  const backButton = (id = ".menu") => quickReplyButton(BACK_BUTTON_TEXT, id);
  const contactButton = () =>
    ownerUrl ? urlButton(CONTACT_BUTTON_TEXT, ownerUrl) : null;

  if (mode === "bug") {
    // Le bug menu ouvre maintenant le choix de plateforme : ses commandes
    // sont réparties entre Android et iPhone (voir lib/menu.js).
    buttons.push(
      singleSelectButton(PLATFORM_BUTTON_TEXT, {
        title: PLATFORM_BUTTON_TITLE,
        sections: [{ title: "🩸 PLATFORM", rows: platformRows() }],
      })
    );
    buttons.push(backButton(".menu"));
  } else if (mode === "platform") {
    // Menu d'une plateforme : retour au choix Android / iPhone.
    buttons.push(quickReplyButton(PLATFORM_BUTTON_TEXT, ".bugmenu"));
    buttons.push(backButton(".menu"));
  } else if (mode === "thanks") {
    // Page THANK TO : la liste pour choisir un nom, le retour et le contact.
    buttons.push(thankListButton());
    buttons.push(backButton(".menu"));
    const contact = contactButton();
    if (contact) buttons.push(contact);
  } else if (mode === "credit") {
    buttons.push(backButton(".thanks"));
  } else if (mode === "owner") {
    const contact = contactButton();
    if (contact) buttons.push(contact);
    buttons.push(backButton(".menu"));
  } else {
    buttons.push(backButton(".menu"));
  }

  return buildInteractive({ body, imageMessage: image, buttons });
}

// Repli en texte simple : le contenu part en légende de la photo.
function buildMenuFallback(menuBody = "") {
  const body = String(menuBody || "").trim() || "Choose an option 👇";
  return [body, "", "💐 THANK TO : .thanks", "⤵️ BACK : .menu", "📋 ALL : .allmenu", "🦠 BUG : .bugmenu"].join("\n");
}

function buildIntroFallback(introBody = "") {
  const body = String(introBody || "").trim() || "Hi, this bot uses Baileys.";
  return [
    body,
    "",
    "👑 OWNER MENU : .ownermenu",
    "📋 ALL MENU : .allmenu",
    "🩸 BUG MENU : .bugmenu",
    "👥 GROUP MENU : .groupmenu",
  ].join("\n");
}


/*
 * Charge utile NATIVE de ce fork Baileys.
 *
 * Son handler `handleInteractive` ne lit pas `header.imageMessage` : il prend
 * le corps dans `title`, le pied dans `footer`, la photo dans `image` et les
 * boutons dans `buttons`. Il fabrique ensuite lui-même l'en-tête média.
 * On lui donne donc exactement ce qu'il attend.
 */
function buildNativeMenu({ body, footer, image, buttons }) {
  return {
    interactiveMessage: {
      title: String(body || ""),
      footer: String(footer || FOOTER),
      image: image || undefined,
      buttons: buttons || [],
    },
  };
}

module.exports = {
  buildInteractive,
  buildNativeMenu,
  buildIntroButtons,
  buildMenuButtons,
  buildMenuFallback,
  buildIntroFallback,
  quickReplyButton,
  urlButton,
  singleSelectButton,
  INTRO_ROWS,
  FOOTER,
  BACK_BUTTON_TEXT,
  THANK_BUTTON_TEXT,
  CONTACT_BUTTON_TEXT,
  WA_INTERACTIVE_BODY_LIMIT,
};

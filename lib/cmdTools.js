/*
 * Petits outils partagés par les commandes owner/groupe.
 *
 * Rien d'intelligent ici : juste de la lecture/écriture de fichiers JSON et la
 * résolution d'une cible (mention, message cité, ou numéro tapé à la main).
 * Les commandes elles-mêmes restent dans case.js.
 */
const fs = require("fs");

const BANNED_FILE = "./allfunc/banned.json";

function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, "utf8").trim();
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.log(`[cmd] lecture impossible ${file} : ${error?.message || error}`);
    return fallback;
  }
}

function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

// Un numéro, sans le décoratif (@s.whatsapp.net, +, espaces…).
function digitsOnly(value) {
  return String(value || "").replace(/[^0-9]/g, "");
}

/*
 * Trouve la personne visée par une commande :
 *   1. une mention (@quelqu'un) ;
 *   2. l'auteur du message cité ;
 *   3. un numéro tapé après la commande.
 * Renvoie un JID, ou null si rien n'est exploitable.
 */
function resolveTarget({ text, mentionedJid, quotedSender } = {}) {
  const mentioned = Array.isArray(mentionedJid) ? mentionedJid.find(Boolean) : null;
  const raw = mentioned || quotedSender || text;
  const num = digitsOnly(raw);
  if (!num || num.length < 6) return null;
  return `${num}@s.whatsapp.net`;
}

function bannedList() {
  const list = readJson(BANNED_FILE, []);
  return Array.isArray(list) ? list.map(digitsOnly).filter(Boolean) : [];
}

function isBanned(jid) {
  const num = digitsOnly(jid);
  return Boolean(num) && bannedList().includes(num);
}

// Ajoute au fichier. Renvoie "added" ou "already".
function banUser(jid) {
  const num = digitsOnly(jid);
  const list = bannedList();
  if (list.includes(num)) return "already";
  list.push(num);
  writeJson(BANNED_FILE, list);
  return "added";
}

// Retire du fichier. Renvoie "removed" ou "absent".
function unbanUser(jid) {
  const num = digitsOnly(jid);
  const list = bannedList();
  if (!list.includes(num)) return "absent";
  writeJson(BANNED_FILE, list.filter((item) => item !== num));
  return "removed";
}

module.exports = {
  BANNED_FILE,
  readJson,
  writeJson,
  digitsOnly,
  resolveTarget,
  bannedList,
  isBanned,
  banUser,
  unbanUser,
};

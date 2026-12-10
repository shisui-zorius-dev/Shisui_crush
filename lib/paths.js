/*
 * Emplacements des données du bot.
 *
 * Règle : AUCUNE session WhatsApp dans le dépôt. Une session contient les clés
 * de l'appareil ; elle vit sur le disque du service de déploiement.
 *
 * Ordre : DATA_DIR > /var/data/dentsu (disque Render) > <projet>/.data
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function resolveDataDir() {
  const fromEnv = String(process.env.DATA_DIR || "").trim();
  if (fromEnv) return path.resolve(fromEnv);
  if (fs.existsSync("/var/data")) return path.join("/var/data", "dentsu");
  return path.join(ROOT, ".data");
}

const DATA_DIR = resolveDataDir();
const PAIRING_DIR = path.join(DATA_DIR, "pairing");
const PAIRING_FILE = path.join(PAIRING_DIR, "pairing.json");
const SESSION_SNAPSHOT = path.join(PAIRING_DIR, "session.txt");

function ensureDirs() {
  try {
    fs.mkdirSync(PAIRING_DIR, { recursive: true });
  } catch (error) {
    console.log("[paths] dossier de données non créé :", error.message);
  }
}

function authDirFor(number) {
  ensureDirs();
  const dir = path.join(PAIRING_DIR, String(number || "").replace(/[^0-9]/g, ""));
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (error) {
    console.log("[paths] dossier de session non créé :", error.message);
  }
  return dir;
}

/*
 * Purge demandée par l'utilisateur : à chaque redéploiement Render, le bot doit
 * repartir d'une session neuve (donc redemander un code de jumelage), pour être
 * sûr de tourner sur la nouvelle version et jamais sur des identifiants périmés.
 *
 * Variables :
 *   PURGE_SESSION_ON_BOOT=1  (défaut) purge au démarrage
 *   PURGE_SESSION_ON_BOOT=0  conserve la session (disque persistant)
 */
function purgeSessions(reason = "démarrage") {
  if (String(process.env.PURGE_SESSION_ON_BOOT || "1").trim() === "0") {
    console.log("[session] purge désactivée (PURGE_SESSION_ON_BOOT=0)");
    return false;
  }
  try {
    if (!fs.existsSync(PAIRING_DIR)) {
      ensureDirs();
      return false;
    }
    const entries = fs.readdirSync(PAIRING_DIR, { withFileTypes: true });
    let removed = 0;
    for (const entry of entries) {
      const target = path.join(PAIRING_DIR, entry.name);
      // On garde le dossier : il est recréé au besoin.
      if (entry.isDirectory()) {
        fs.rmSync(target, { recursive: true, force: true });
        removed++;
      } else if (entry.name !== "session.txt") {
        fs.rmSync(target, { force: true });
      }
    }
    console.log(`[session] ${removed} session(s) purgée(s) au ${reason} — jumelage requis`);
    return true;
  } catch (error) {
    console.log("[session] purge impossible :", error.message);
    return false;
  }
}

module.exports = {
  ROOT,
  DATA_DIR,
  PAIRING_DIR,
  PAIRING_FILE,
  SESSION_SNAPSHOT,
  ensureDirs,
  authDirFor,
  purgeSessions,
};

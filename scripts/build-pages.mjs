#!/usr/bin/env node
/*
 * Prépare le dossier `pages/` pour Cloudflare Pages.
 *
 * Cloudflare Pages ne sert que des fichiers statiques : il héberge la page de
 * jumelage, pas le bot. Les appels `/api/*` sont renvoyés vers le serveur Node
 * (Render) par une réécriture `_redirects` (statut 200) : le navigateur reste
 * sur le domaine pages.dev, donc pas de CORS et le `?secret=` fonctionne.
 *
 * Utilisation :
 *   npm run pages:build
 *   PAIR_API_HOST=mon-bot.onrender.com npm run pages:build
 *
 * La page reste la MÊME que celle servie par server.js : une seule source,
 * `public/pairing.html`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "public", "pairing.html");
const OUT = path.join(ROOT, "pages");

// Hôte du bot (sans https://). Surchargeable par variable d'environnement.
const rawHost = String(process.env.PAIR_API_HOST || "dentsu-kill-bot.onrender.com").trim();
const HOST = rawHost.replace(/^https?:\/\//i, "").replace(/\/+$/, "");

if (!/^[a-z0-9.-]+(:\d+)?$/i.test(HOST)) {
  console.error(`❌ PAIR_API_HOST invalide : "${rawHost}"`);
  console.error("   Attendu : un nom d'hôte, par exemple dentsu-kill-bot.onrender.com");
  process.exit(1);
}

if (!fs.existsSync(SRC)) {
  console.error(`❌ Page introuvable : ${SRC}`);
  process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });

// 1) La page de jumelage devient l'index du site.
let html = fs.readFileSync(SRC, "utf8");
// Adresse directe du serveur : secours si le proxy `/api/*` n'est pas suivi.
const apiMeta = `<meta name="pair-api" content="https://${HOST}">`;
// Attention : le script de la page mentionne aussi `meta[name="pair-api"]`,
// on cherche donc la balise complète, pas le simple nom.
if (!html.includes('name="pair-api" content=')) {
  html = html.replace(/<meta name="theme-color"[^>]*>/, (tag) => `${tag}\n${apiMeta}`);
}
fs.writeFileSync(path.join(OUT, "index.html"), html);

// Bannière servie par le site lui-même : la page ne dépend plus d'un CDN
// externe (certains navigateurs/réseaux bloquent catbox).
const banner = path.join(ROOT, "public", "banner.jpg");
if (fs.existsSync(banner)) fs.copyFileSync(banner, path.join(OUT, "banner.jpg"));


/* 2) `_redirects` : le proxy vers un domaine externe n'est pas autorisé (le
 * relais API est une Function), MAIS les règles locales sont appliquées. On
 * s'en sert comme liste blanche : seuls la page de jumelage et ses fichiers
 * sont servis ; tout le reste (code du bot, sessions, notes) renvoie 404.
 * Les règles sont évaluées dans l'ordre, la dernière attrape tout. */
const redirects = [
  "# Généré par scripts/build-pages.mjs — ne pas éditer à la main.",
  "# Liste blanche : seule la page de jumelage est publique sur ce domaine.",
  "/api/* /api/:splat 200",
  "/healthz /healthz 200",
  "/owner /owner/index.html 200",
  "/owner/ /owner/index.html 200",
  "/pairing /pairing/ 301",
  "/pairing/ /pairing/index.html 200",
  "/ /index.html 200",
  "/index.html /index.html 200",
  "/404.html /404.html 200",
  "/* /404.html 404",
  "",
].join("\n");
fs.writeFileSync(path.join(OUT, "_redirects"), redirects);

// 3) En-têtes de sécurité (Pages les applique sans configuration).
const headers = [
  "/*",
  "  X-Content-Type-Options: nosniff",
  "  X-Frame-Options: DENY",
  "  Referrer-Policy: no-referrer",
  "  Permissions-Policy: geolocation=(), microphone=(), camera=()",
  "",
  "/index.html",
  "  Cache-Control: no-store",
  "",
].join("\n");
fs.writeFileSync(path.join(OUT, "_headers"), headers);

// 4) Page 404 minimale, aux couleurs du bot.
const notFound = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 — Page not found</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center;
    background: radial-gradient(900px 500px at 20% -10%, rgba(124,92,255,.2), transparent 60%),
                radial-gradient(700px 480px at 90% 10%, rgba(255,59,92,.18), transparent 60%), #07080c;
    color: #eef1f8; font: 15px/1.6 ui-sans-serif, system-ui, sans-serif; text-align: center; padding: 24px; }
  h1 { font-size: 20px; margin: 0 0 6px; }
  p { color: #8b93a7; margin: 0 0 18px; font-size: 13.5px; }
  a { display: inline-block; padding: 12px 18px; border-radius: 12px; text-decoration: none;
      color: #fff; font-weight: 600; background: linear-gradient(135deg, #ff3b5c, #7c5cff); }
</style>
</head>
<body>
  <main>
    <h1>404 — nothing here</h1>
    <p>This page does not exist. The pairing console is one click away.</p>
    <a href="/">Open pairing</a>
  </main>
</body>
</html>
`;
fs.writeFileSync(path.join(OUT, "404.html"), notFound);

/* Les fichiers `_redirects` / `_headers` sont cherchés à la RACINE du
 * déploiement. On les copie aussi à côté de `public/`, pour que le site
 * fonctionne même si Cloudflare est réglé sur la racine du dépôt. */
for (const name of ["index.html", "404.html", "_headers", "_redirects", "banner.jpg"]) {
  if (!fs.existsSync(path.join(OUT, name))) continue;
  fs.copyFileSync(path.join(OUT, name), path.join(ROOT, name));
}
// Cloudflare ne sert que ces fichiers si le dossier de sortie est la racine.
const assetsIgnore = [
  "# Généré par scripts/build-pages.mjs — seuls ces fichiers sont publics.",
  "*",
  "!index.html",
  "!404.html",
  "!pairing/",
  "!pairing/index.html",
  "",
].join("\n");
fs.writeFileSync(path.join(ROOT, ".assetsignore"), assetsIgnore);

// `/pairing` reste accessible (adresse courte).
fs.mkdirSync(path.join(ROOT, "pairing"), { recursive: true });
fs.copyFileSync(path.join(OUT, "index.html"), path.join(ROOT, "pairing", "index.html"));

console.log(`✅ pages/ prêt — API → https://${HOST}`);
console.log("   Déployer : npm run pages:deploy");
console.log("   (ou glisser-déposer le dossier pages/ dans Cloudflare Pages)");

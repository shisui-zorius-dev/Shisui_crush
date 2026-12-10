/*
 * Middleware Cloudflare Pages : liste blanche stricte.
 *
 * Le dossier de sortie du projet est la racine du dépôt (réglage du dashboard
 * Cloudflare). Sans garde-fou, `/case.js`, `/pair.js`, `/NOTES-INTERNES.md`…
 * seraient téléchargeables. `_redirects` ne suffit pas : les fichiers
 * statiques existants sont servis AVANT les règles. Un middleware, lui,
 * s'exécute avant le routage statique.
 *
 * Seuls la page de jumelage et les routes d'API sont autorisés ; tout le reste
 * renvoie la page 404. Si le dossier de sortie est `pages/` (via
 * `wrangler.toml`), ce middleware ne voit que ces fichiers et laisse passer.
 */

const ALLOWED_EXACT = new Set([
  "/",
  "/index.html",
  "/pairing",
  "/pairing/",
  "/pairing/index.html",
  "/404.html",
  "/favicon.ico",
  "/healthz",
  "/owner",
  "/owner/",
  "/owner/index.html",
  "/robots.txt",
]);

// Préfixes autorisés (API relais + fichiers publics de la page).
const ALLOWED_PREFIXES = ["/api/"];

// Extensions réellement servies par la page de jumelage.
const PUBLIC_ASSET = /\.(?:js|css|png|jpe?g|webp|svg|ico|woff2?|map)$/i;

function isAllowed(pathname) {
  if (ALLOWED_EXACT.has(pathname)) return true;
  if (ALLOWED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return true;
  // Un fichier au même niveau que index.html (assets de la page) reste servi ;
  // seuls les fichiers « source » connus sont bloqués ci-dessous.
  if (PUBLIC_ASSET.test(pathname)) return true;
  return false;
}

// Fichiers du bot qui ne doivent jamais sortir, même avec une extension permise.
const FORBIDDEN = /(^|\/)(case|pair|index|server|autoload|Settings|session|token|utils)\.js$|(^|\/)(lib|allfunc|database|richstore|scripts|tests|functions|media|setting|src)\/|\.(md|json|env|lock|log|toml|yml|yaml)$/i;

export const onRequest = async (context) => {
  const url = new URL(context.request.url);
  const { pathname } = url;

  if (isAllowed(pathname) && !FORBIDDEN.test(pathname)) {
    return context.next();
  }

  // 404 maison, servi par le même déploiement.
  try {
    const res = await context.env.ASSETS?.fetch?.(new URL("/404.html", url).toString());
    if (res && res.ok) {
      return new Response(await res.arrayBuffer(), {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
  } catch { /* ignore : on renvoie le texte minimal */ }

  return new Response("404 — Page not found", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
};

/*
 * Proxy Cloudflare Pages → serveur du bot (Render).
 *
 * Cloudflare Pages ne sert que du statique : cette Function relaie les appels
 * `/api/*` et `/healthz` vers le serveur Node qui fait tourner le bot. Le
 * navigateur reste sur le domaine pages.dev, donc pas de CORS et le `?secret=`
 * de la page continue de fonctionner.
 *
 * Cible : variable d'environnement `PAIR_API_ORIGIN`
 * (par défaut https://dentsu-kill-bot.onrender.com).
 *
 * Fichier : functions/api/[[path]].js  →  attrape /api/…
 *           functions/healthz.js       →  /healthz
 */
const DEFAULT_ORIGIN = "https://dentsu-kill-bot.onrender.com";

function origin(env) {
  const raw = String(env?.PAIR_API_ORIGIN || DEFAULT_ORIGIN).trim();
  return raw.replace(/\/+$/, "");
}

function cors(env) {
  return {
    "Access-Control-Allow-Origin": String(env?.PAGES_ORIGIN || "*"),
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-pair-secret",
    "Access-Control-Max-Age": "86400",
  };
}

export const onRequest = async (context) => {
  const { request, env, params } = context;
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors(env) });
  }

  // `[[path]]` est un tableau de segments ; on reconstruit l'URL d'origine.
  const rest = Array.isArray(params.path)
    ? params.path.map((p) => encodeURIComponent(p)).join("/")
    : String(params.path || "");
  const target = `${origin(env)}/api/${rest}${url.search}`;

  const headers = new Headers();
  const pass = ["content-type", "x-pair-secret", "authorization", "accept", "user-agent"];
  for (const name of pass) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const init = { method: request.method, headers, redirect: "manual" };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  let upstream;
  try {
    upstream = await fetch(target, init);
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "The bot server is unreachable. Try again in a moment." }),
      { status: 502, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(env) } },
    );
  }

  const outHeaders = new Headers(cors(env));
  const contentType = upstream.headers.get("content-type") || "application/json; charset=utf-8";
  outHeaders.set("Content-Type", contentType);
  outHeaders.set("Cache-Control", "no-store");

  const body = await upstream.arrayBuffer();
  return new Response(body, { status: upstream.status, headers: outHeaders });
};

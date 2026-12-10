// Relais de /healthz vers le serveur du bot (voir functions/api/[[path]].js).
const DEFAULT_ORIGIN = "https://dentsu-kill-bot.onrender.com";

export const onRequest = async ({ env }) => {
  const base = String(env?.PAIR_API_ORIGIN || DEFAULT_ORIGIN).trim().replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/healthz`, { headers: { accept: "application/json" } });
    return new Response(await res.arrayBuffer(), {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "bot server unreachable" }), {
      status: 502,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
};

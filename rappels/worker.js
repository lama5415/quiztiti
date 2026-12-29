/* QuizTiti — service de rappels (Cloudflare Worker, offre gratuite).

   Il réveille les appareils à l'heure choisie, rien de plus : la notification part
   vide, et c'est l'appli, sur l'appareil, qui choisit le message (js/rappels.js).
   Le service ne connaît donc ni prénom, ni série, ni résultats. Il garde, par
   appareil : l'adresse de notification, l'heure, le fuseau et le dernier jour fait.

   Liaison attendue : STORE (espace KV). Déclencheur : toutes les heures (0 * * * *). */

const SITE = "https://quiztiti.magnien.net";
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;
const LAST_CALL = 20; // second et dernier rappel, si la séance n'est toujours pas faite
const MAX_DEVICES = 200;
const MAX_BODY = 4000;

const encoder = new TextEncoder();

function base64url(data) {
  const bytes = typeof data === "string" ? encoder.encode(data) : new Uint8Array(data);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/* ---------------- Clés du service (norme VAPID) ---------------- */

// Créées une seule fois, à la première demande. La clé privée ne quitte jamais l'espace KV.
async function loadKeys(env, create) {
  let keys = await env.STORE.get("vapid", "json");
  if (!keys && create) {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    keys = {
      publicKey: base64url(await crypto.subtle.exportKey("raw", pair.publicKey)),
      privateKey: await crypto.subtle.exportKey("jwk", pair.privateKey)
    };
    await env.STORE.put("vapid", JSON.stringify(keys));
  }
  return keys;
}

async function authorization(keys, endpoint) {
  const claims = { aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE };
  const unsigned = base64url(JSON.stringify({ typ: "JWT", alg: "ES256" })) + "." + base64url(JSON.stringify(claims));
  const key = await crypto.subtle.importKey("jwk", keys.privateKey, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, encoder.encode(unsigned));
  return "vapid t=" + unsigned + "." + base64url(signature) + ", k=" + keys.publicKey;
}

/* ---------------- Appareils inscrits ---------------- */

async function deviceId(endpoint) {
  return "device:" + base64url(await crypto.subtle.digest("SHA-256", encoder.encode(endpoint)));
}

function validEndpoint(endpoint) {
  if (typeof endpoint !== "string" || endpoint.length > 1000) return false;
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && !url.port && PUSH_HOSTS.test(url.hostname);
  } catch (e) {
    return false;
  }
}

// Heure et date locales de l'appareil, ou null si le fuseau est inconnu.
function localTime(tz, now) {
  try {
    const parts = {};
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23"
    }).formatToParts(now).forEach(function (p) { parts[p.type] = p.value; });
    return { hour: Number(parts.hour), date: parts.year + "-" + parts.month + "-" + parts.day };
  } catch (e) {
    return null;
  }
}

// Envoie un réveil sans contenu. Une adresse périmée est effacée.
async function wake(env, keys, id, device) {
  const response = await fetch(device.endpoint, {
    method: "POST",
    headers: {
      Authorization: await authorization(keys, device.endpoint),
      TTL: "7200", // appareil éteint : au-delà de deux heures, le rappel n'a plus de sens
      Urgency: "high",
      Topic: "titi" // un nouveau rappel remplace celui qui n'est pas encore arrivé
    }
  });
  if (response.status === 404 || response.status === 410) await env.STORE.delete(id);
  return response.status;
}

async function remindAll(env, now) {
  const keys = await loadKeys(env, false);
  if (!keys) return;
  const { keys: list } = await env.STORE.list({ prefix: "device:" });
  await Promise.all(list.map(async function (entry) {
    const device = await env.STORE.get(entry.name, "json");
    const local = device && localTime(device.tz, now);
    if (!local || device.done === local.date) return;
    if (local.hour !== device.hour && local.hour !== LAST_CALL) return;
    const status = await wake(env, keys, entry.name, device).catch(function (e) { return e.message; });
    if (status !== 201 && status !== 200) console.error(JSON.stringify({ message: "rappel non parti", status: status }));
  }));
}

/* ---------------- Demandes de l'appli ---------------- */

const ACTIONS = {
  // Inscrit l'appareil, ou change son heure.
  async subscribe(env, id, device, body) {
    if (!Number.isInteger(body.hour) || body.hour < 7 || body.hour > 21 || !localTime(body.tz, new Date())) return 400;
    if (!device) {
      const { keys: list } = await env.STORE.list({ prefix: "device:", limit: MAX_DEVICES });
      if (list.length >= MAX_DEVICES) return 503;
    }
    await env.STORE.put(id, JSON.stringify({ ...device, endpoint: body.endpoint, hour: body.hour, tz: body.tz }));
    return 204;
  },
  // Séance faite : pas de rappel ce jour-là.
  async done(env, id, device, body) {
    if (!device) return 404;
    if (!/^\d{4}-\d\d-\d\d$/.test(body.date)) return 400;
    if (device.done !== body.date) await env.STORE.put(id, JSON.stringify({ ...device, done: body.date }));
    return 204;
  },
  async unsubscribe(env, id) {
    await env.STORE.delete(id);
    return 204;
  },
  // Rappel d'essai, tout de suite (au plus un toutes les dix secondes).
  async test(env, id, device) {
    if (!device) return 404;
    if (device.tested > Date.now() - 10000) return 429;
    await env.STORE.put(id, JSON.stringify({ ...device, tested: Date.now() }));
    const status = await wake(env, await loadKeys(env, false), id, device);
    return status === 201 || status === 200 ? 204 : 502;
  }
};

export default {
  async fetch(request, env) {
    const headers = { "Access-Control-Allow-Origin": SITE, Vary: "Origin" };
    const reply = function (status, data) {
      return new Response(data ? JSON.stringify(data) : null, {
        status, headers: data ? { ...headers, "Content-Type": "application/json" } : headers
      });
    };
    const action = new URL(request.url).pathname.slice(1);
    if (request.method === "GET" && action === "key") {
      return reply(200, { key: (await loadKeys(env, true)).publicKey });
    }
    if (request.method !== "POST" || !Object.hasOwn(ACTIONS, action)) return reply(404);
    if (request.headers.get("Origin") !== SITE) return reply(403);
    if (Number(request.headers.get("Content-Length")) > MAX_BODY) return reply(413);
    const text = await request.text();
    if (text.length > MAX_BODY) return reply(413); // taille non annoncée
    let body;
    try { body = JSON.parse(text); } catch (e) { return reply(400); }
    if (!body || !validEndpoint(body.endpoint)) return reply(400);
    const id = await deviceId(body.endpoint);
    return reply(await ACTIONS[action](env, id, await env.STORE.get(id, "json"), body));
  },

  async scheduled(event, env) {
    await remindAll(env, new Date(event.scheduledTime));
  }
};

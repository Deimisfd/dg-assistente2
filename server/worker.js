/**
 * Serviço de IA do DG Assistente (Cloudflare Worker).
 * As credenciais dos provedores ficam SOMENTE nos secrets do Worker:
 * OPENAI_API_KEY, GEMINI_API_KEY e ANTHROPIC_API_KEY.
 * Todos os clientes usam este backend; nenhuma chave é enviada ao app.
 *
 * Limites de segurança: tamanho da conversa, tamanho da resposta e, se o binding
 * RATE_LIMITER existir, limite de pedidos por IP.
 */
const MODEL = "claude-sonnet-5-5"; // Modelo configurado no servidor; confirme acesso no painel do provedor.
const MAX_TOKENS = 4096;
const MAX_MESSAGES = 30;
const MAX_CHARS = 24000;
const MAX_BODY_BYTES = 2 * 1024 * 1024;

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type, authorization",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "cache-control": "no-store"
};
function bytesToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", ...CORS } });

// Bloqueio preventivo de pedidos de nudez/sexualização na geração de imagens.
// A validação ocorre no servidor, antes de consumir o Workers AI.
function isDisallowedImagePrompt(value) {
  const normalized = String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\u00a0/g, " ");
  const nudityTerms = /\b(nu|nua|nuas|pelado|pelada|pelados|peladas|nude|nudes|naked|topless|sem roupa|sem roupas|sem vestimenta|sem vestir roupa|despido|despida|undressed|fully nude)\b/i;
  const sexualTerms = /\b(sexo|sexual|erotico|erotica|pornografico|pornografica|fetiche|genitais|genitalia|seios expostos|partes intimas)\b/i;
  const personTerms = /\b(pessoa|pessoas|mulher|mulheres|homem|homens|menina|menino|garota|garoto|adolescente|crianca|personagem|modelo|corpo|figura humana|woman|man|girl|boy|person|people|character|human)\b/i;
  return nudityTerms.test(normalized) || (sexualTerms.test(normalized) && personTerms.test(normalized));
}


function b64url(value) {
  const bytes = typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
async function signSession(payload, secret) {
  const head = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify(payload));
  const data = head + "." + body;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return data + "." + b64url(sig);
}
async function verifySignedToken(token, secret) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const data = parts[0] + "." + parts[1];
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const raw = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/") + "===".slice((parts[2].length + 3) % 4)), c => c.charCodeAt(0));
    if (!await crypto.subtle.verify("HMAC", key, raw, new TextEncoder().encode(data))) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/") + "===".slice((parts[1].length + 3) % 4)));
    if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000) || !payload.sub || (!payload.uid && !payload.purpose)) return null;
    return payload;
  } catch (_) { return null; }
}
async function verifySession(token, secret) {
  const payload = await verifySignedToken(token, secret);
  if (!payload || payload.iss !== "dg-ia" || !payload.uid || payload.purpose) return null;
  return payload;
}
function base32Encode(bytes) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, value = 0, out = "";
  for (const byte of bytes) { value = (value << 8) | byte; bits += 8; while (bits >= 5) { out += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += alphabet[(value << (5 - bits)) & 31];
  return out;
}
function base32Decode(value) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, buffer = 0; const out = [];
  for (const char of String(value).toUpperCase().replace(/=+$/,"")) {
    const n = alphabet.indexOf(char); if (n < 0) throw new Error("Secret TOTP inválido.");
    buffer = (buffer << 5) | n; bits += 5;
    if (bits >= 8) { out.push((buffer >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
async function totpCode(secret, counter) {
  const key = await crypto.subtle.importKey("raw", base32Decode(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const msg = new Uint8Array(8); let n = BigInt(counter);
  for (let i = 7; i >= 0; i--) { msg[i] = Number(n & 255n); n >>= 8n; }
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const offset = mac[mac.length - 1] & 15;
  const binary = ((mac[offset] & 127) << 24) | ((mac[offset + 1] & 255) << 16) | ((mac[offset + 2] & 255) << 8) | (mac[offset + 3] & 255);
  return String(binary % 1000000).padStart(6, "0");
}
async function encryptTotpSecret(secret, signingSecret) {
  const material = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(signingSecret));
  const key = await crypto.subtle.importKey("raw", material, "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(secret));
  return b64url(iv) + "." + b64url(encrypted);
}
async function decryptTotpSecret(value, signingSecret) {
  const parts = String(value).split(".");
  if (parts.length !== 2) throw new Error("Registro 2FA inválido.");
  const decode = (part) => Uint8Array.from(atob(part.replace(/-/g,"+").replace(/_/g,"/") + "===".slice((part.length+3)%4)), c => c.charCodeAt(0));
  const material = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(signingSecret));
  const key = await crypto.subtle.importKey("raw", material, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name:"AES-GCM", iv:decode(parts[0]) }, key, decode(parts[1]));
  return new TextDecoder().decode(plain);
}
async function verifyTotp(secret, code) {
  if (!/^\d{6}$/.test(String(code || ""))) return false;
  const step = Math.floor(Date.now() / 30000);
  for (let drift = -1; drift <= 1; drift++) if (await totpCode(secret, step + drift) === String(code)) return true;
  return false;
}
async function getStoredTotp(env, sub) {
  const id = env.TWO_FACTOR.idFromName(String(sub));
  const stub = env.TWO_FACTOR.get(id);
  const response = await stub.fetch("https://dg-2fa.internal/get", { method: "POST" });
  if (!response.ok) throw new Error("Não foi possível consultar o cadastro 2FA.");
  const data = await response.json();
  return data.secret || null;
}
async function putStoredTotp(env, sub, secret) {
  const id = env.TWO_FACTOR.idFromName(String(sub));
  const stub = env.TWO_FACTOR.get(id);
  const response = await stub.fetch("https://dg-2fa.internal/put", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ secret }) });
  if (!response.ok) throw new Error("Não foi possível salvar o cadastro 2FA.");
}
export class TwoFactorStore {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (request.method === "POST" && path === "/get") {
      const secret = await this.ctx.storage.get("totp-secret");
      return Response.json({ secret: secret || null });
    }
    if (request.method === "POST" && path === "/put") {
      const body = await request.json();
      if (typeof body.secret !== "string" || body.secret.length > 512) return Response.json({ error: "Registro inválido." }, { status: 400 });
      await this.ctx.storage.put("totp-secret", body.secret);
      return Response.json({ ok: true });
    }
    if (request.method === "POST" && path === "/chats/get") {
      const ids = (await this.ctx.storage.get("conversation-index")) || [];
      const chats = [];
      for (const id of ids) {
        const chat = await this.ctx.storage.get("conversation:" + id);
        if (chat) chats.push(chat);
      }
      return Response.json({ chats });
    }
    if (request.method === "POST" && path === "/chats/put") {
      const body = await request.json();
      if (!Array.isArray(body.chats) || body.chats.length > 30) return Response.json({ error: "Histórico inválido." }, { status: 400 });
      const safe = body.chats.filter(chat => chat && typeof chat.id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(chat.id)).map(chat => ({
        id: chat.id,
        title: String(chat.title || "Novo chat").slice(0,100),
        updatedAt: Number(chat.updatedAt) || Date.now(),
        history: (Array.isArray(chat.history) ? chat.history : []).slice(-24).map(message => ({
          role: message.role === "user" ? "user" : "assistant",
          text: String(message.text || "").slice(0,3000),
          links: Array.isArray(message.links) ? message.links.slice(0,2).filter(link => link && typeof link.url === "string" && /^https:\/\//i.test(link.url)).map(link => ({url:link.url.slice(0,512),label:String(link.label || "").slice(0,100)})) : []
        }))
      }));
      const oldIds = (await this.ctx.storage.get("conversation-index")) || [];
      const newIds = safe.map(chat => chat.id);
      for (const oldId of oldIds) if (!newIds.includes(oldId)) await this.ctx.storage.delete("conversation:" + oldId);
      for (const chat of safe) await this.ctx.storage.put("conversation:" + chat.id, chat);
      await this.ctx.storage.put("conversation-index", newIds);
      return Response.json({ ok: true, count: safe.length });
    }
    return new Response("Not found", { status: 404 });
  }
}
async function createSession(sub, email, env) {
  const uid = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  const token = await signSession({ iss: "dg-ia", sub, uid, email: email || "", iat: now, exp: now + 43200 }, env.SESSION_SIGNING_SECRET);
  return { token, user: { email: email || "", id: uid }, expiresIn: 43200 };
}
async function authenticateGoogle(idToken, env) {
  if (!env.GOOGLE_CLIENT_ID || !env.SESSION_SIGNING_SECRET || !env.TWO_FACTOR) return { error: "Configure GOOGLE_CLIENT_ID, SESSION_SIGNING_SECRET e o armazenamento TWO_FACTOR no Worker." };
  if (typeof idToken !== "string" || idToken.length > 10000) return { error: "Credencial Google inválida." };
  const response = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken));
  if (!response.ok) return { error: "O Google não validou a conta. Entre novamente." };
  const profile = await response.json();
  if (profile.aud !== env.GOOGLE_CLIENT_ID || !["https://accounts.google.com","accounts.google.com"].includes(profile.iss) || !(profile.email_verified === "true" || profile.email_verified === true) || !profile.sub) return { error: "A conta Google não corresponde ao aplicativo ou não está verificada." };
  // Limite temporário por identificador do Google; não cria um grafo de identidades.
  if (env.AUTH_ACCOUNT_LIMITER) {
    const result = await env.AUTH_ACCOUNT_LIMITER.limit({ key: "google-sub:" + String(profile.sub) });
    if (!result.success) return { rateLimited: true };
  }
  const stored = await getStoredTotp(env, profile.sub);
  if (stored) {
    const challengeToken = await signSession({ purpose: "2fa-login", uid: crypto.randomUUID(), sub: profile.sub, email: profile.email || "", exp: Math.floor(Date.now()/1000) + 300 }, env.SESSION_SIGNING_SECRET);
    return { twoFactorRequired: true, challengeToken, email: profile.email || "" };
  }
  const secretBytes = crypto.getRandomValues(new Uint8Array(20));
  const secret = base32Encode(secretBytes);
  const setupToken = await signSession({ purpose: "2fa-setup", uid: crypto.randomUUID(), sub: profile.sub, email: profile.email || "", secret, exp: Math.floor(Date.now()/1000) + 600 }, env.SESSION_SIGNING_SECRET);
  const issuer = "DG%20IA";
  const label = encodeURIComponent((profile.email || profile.sub));
  const otpauthUrl = "otpauth://totp/" + issuer + ":" + label + "?secret=" + secret + "&issuer=" + issuer + "&algorithm=SHA1&digits=6&period=30";
  return { setupRequired: true, setupToken, secret, otpauthUrl, email: profile.email || "" };
}
async function verifyTwoFactor(body, env) {
  if (!env.SESSION_SIGNING_SECRET || !env.TWO_FACTOR) return { error: "Armazenamento 2FA não configurado." };
  const challenge = await verifySignedToken(String(body.challengeToken || ""), env.SESSION_SIGNING_SECRET);
  if (!challenge || !["2fa-setup","2fa-login"].includes(challenge.purpose)) return { error: "Desafio expirado. Entre novamente com Google." };
  if (env.AUTH_ACCOUNT_LIMITER) {
    const result = await env.AUTH_ACCOUNT_LIMITER.limit({ key: "google-sub:" + String(challenge.sub) });
    if (!result.success) return { rateLimited: true };
  }
  let secret;
  if (challenge.purpose === "2fa-setup") {
    secret = challenge.secret;
    if (!await verifyTotp(secret, body.code)) return { error: "Código incorreto. Confira o aplicativo autenticador e tente novamente." };
    await putStoredTotp(env, challenge.sub, await encryptTotpSecret(secret, env.SESSION_SIGNING_SECRET));
  } else {
    const encryptedSecret = await getStoredTotp(env, challenge.sub);
    secret = encryptedSecret ? await decryptTotpSecret(encryptedSecret, env.SESSION_SIGNING_SECRET) : null;
    if (!secret || !await verifyTotp(secret, body.code)) return { error: "Código de dois fatores incorreto." };
  }
  return await createSession(challenge.sub, challenge.email, env);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const pathname = new URL(request.url).pathname;
    if (request.method === "GET" && pathname.endsWith("/auth/config")) {
      if (!env.GOOGLE_CLIENT_ID) return json({ error: "GOOGLE_CLIENT_ID não configurado no Worker." }, 503);
      return json({ clientId: env.GOOGLE_CLIENT_ID });
    }
    if (request.method === "GET" && pathname.endsWith("/health")) {
      return json({
        ok: true,
        service: "DG IA",
        providers: {
          openai: !!env.OPENAI_API_KEY,
          gemini: !!env.GEMINI_API_KEY,
          claude: !!env.ANTHROPIC_API_KEY,
          cloudflare: !!(env.AI && typeof env.AI.run === "function")
        },
        workersAI: !!(env.AI && typeof env.AI.run === "function"),
        rateLimit: !!env.RATE_LIMITER,
        authRateLimit: !!env.AUTH_IP_LIMITER && !!env.AUTH_ACCOUNT_LIMITER,
        capabilities: ["chat-text", "google-account-chat-history", "local-app-actions", "local-navigation-history", "tts-cloudflare-openai-gemini", "image-cloudflare"]
      });
    }
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);
    if (env.RATE_LIMITER) {
      const ip = request.headers.get("cf-connecting-ip") || "anon";
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) return json({ error: "Muitas perguntas seguidas." }, 429);
    }

    const contentType = request.headers.get("content-type") || "";
    if (!/^application\\/json(?:\\s*;|$)/i.test(contentType)) return json({ error: "Envie o conteúdo como application/json." }, 415);
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) return json({ error: "Solicitação muito grande." }, 413);
    let rawBody;
    try {
      rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) return json({ error: "Solicitação muito grande." }, 413);
    } catch (_) { return json({ error: "Não foi possível ler a solicitação." }, 400); }
    let body;
    try { body = JSON.parse(rawBody); } catch (_) { return json({ error: "JSON inválido." }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "O corpo da solicitação deve ser um objeto JSON." }, 400);

    if (body && (body.action === "google-login" || body.action === "verify-two-factor")) {
      if (env.AUTH_IP_LIMITER) {
        const ip = request.headers.get("cf-connecting-ip") || "anon";
        const result = await env.AUTH_IP_LIMITER.limit({ key: "auth-ip:" + ip });
        if (!result.success) return json({ error: "Muitas tentativas de autenticação. Aguarde um minuto e tente novamente." }, 429);
      }
    }
    if (body && body.action === "google-login") {
      try {
        const auth = await authenticateGoogle(body.credential, env);
        if (auth.rateLimited) return json({ error: "Muitas tentativas para esta conta. Aguarde um minuto e tente novamente." }, 429);
        if (auth.error) return json({ error: auth.error }, 503);
        return json(auth);
      } catch (_) { return json({ error: "Falha ao validar a conta Google." }, 502); }
    }
    if (body && body.action === "verify-two-factor") {
      try {
        const auth = await verifyTwoFactor(body, env);
        if (auth.rateLimited) return json({ error: "Muitas tentativas para esta conta. Aguarde um minuto e tente novamente." }, 429);
        if (auth.error) return json({ error: auth.error }, 401);
        return json(auth);
      } catch (_) { return json({ error: "Falha ao validar o segundo fator." }, 502); }
    }
    const bearer = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i);
    if (!env.SESSION_SIGNING_SECRET) return json({ error: "SESSION_SIGNING_SECRET não configurado no Worker." }, 503);
    const session = bearer && await verifySession(bearer[1], env.SESSION_SIGNING_SECRET);
    if (!session) return json({ error: "Conecte sua conta Google para usar as funções de IA.", code: "google_auth_required" }, 401);
    if (body && body.action === "chats-load") {
      try {
        const id = env.TWO_FACTOR.idFromName(String(session.sub));
        const stub = env.TWO_FACTOR.get(id);
        const response = await stub.fetch("https://dg-account.internal/chats/get", { method: "POST" });
        if (!response.ok) return json({ error: "Não foi possível carregar o histórico." }, 502);
        return json(await response.json());
      } catch (_) { return json({ error: "Falha ao carregar o histórico da conta." }, 502); }
    }
    if (body && body.action === "chats-save") {
      if (!Array.isArray(body.chats) || body.chats.length > 30) return json({ error: "Histórico inválido." }, 400);
      try {
        const id = env.TWO_FACTOR.idFromName(String(session.sub));
        const stub = env.TWO_FACTOR.get(id);
        const response = await stub.fetch("https://dg-account.internal/chats/put", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chats: body.chats }) });
        if (!response.ok) return json({ error: "Não foi possível salvar o histórico." }, 502);
        return json(await response.json());
      } catch (_) { return json({ error: "Falha ao salvar o histórico da conta." }, 502); }
    }
    if (body && body.action === "generate-speech") {
      const text = typeof body.text === "string" ? body.text.trim() : "";
      const provider = ["cloudflare", "openai", "gemini"].includes(body.provider) ? body.provider : "cloudflare";
      if (!text || text.length > 12000) return json({ error: "O texto para narração deve ter entre 1 e 12000 caracteres." }, 400);
      const language = body.language === "en-US" || body.language === "en" ? "en" : "pt-BR";
      if (provider === "cloudflare") {
        const voice = ["ara", "eve", "rex", "sal", "leo"].includes(body.voice) ? body.voice : "ara";
        if (!env.AI || typeof env.AI.run !== "function") return json({ error: "Workers AI não está habilitado neste Worker." }, 503);
        try {
          const generated = await env.AI.run("xai/grok-tts", { text, language, voice_id: voice });
          const audioUrl = generated && (generated.audio || (generated.result && generated.result.audio));
          if (typeof audioUrl !== "string" || !audioUrl.startsWith("https://")) return json({ error: "Cloudflare não retornou um áudio válido." }, 502);
          return json({ audioUrl, voice, language, provider });
        } catch (e) { return json({ error: "Falha na voz Cloudflare. Confira o binding AI e a disponibilidade do modelo." }, 502); }
      }
      if (provider === "openai") {
        const voices = ["alloy", "ash", "ballad", "coral", "echo", "fable", "nova", "onyx", "sage", "shimmer", "verse", "marin", "cedar"];
        const voice = voices.includes(body.voice) ? body.voice : "coral";
        if (!env.OPENAI_API_KEY) return json({ error: "OpenAI TTS não configurado: falta OPENAI_API_KEY no Worker." }, 503);
        try {
          const res = await fetch("https://api.openai.com/v1/audio/speech", {
            method: "POST",
            headers: { "content-type": "application/json", authorization: "Bearer " + env.OPENAI_API_KEY },
            body: JSON.stringify({ model: env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts", voice, input: text, response_format: "mp3" })
          });
          if (!res.ok) return json({ error: "OpenAI TTS retornou HTTP " + res.status + ". Confira a chave, a cota e a disponibilidade do modelo." }, 502);
          const audioData = "data:audio/mpeg;base64," + bytesToBase64(await res.arrayBuffer());
          return json({ audioData, voice, language, provider });
        } catch (e) { return json({ error: "Não foi possível gerar áudio pela OpenAI." }, 502); }
      }
      const geminiVoices = ["Kore", "Puck", "Charon", "Aoede"];
      const voice = geminiVoices.includes(body.voice) ? body.voice : "Kore";
      if (!env.GEMINI_API_KEY) return json({ error: "Gemini TTS não configurado: falta GEMINI_API_KEY no Worker." }, 503);
      try {
        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent", {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text }] }],
            generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { voice } } }
          })
        });
        const data = await res.json();
        if (!res.ok) return json({ error: "Gemini TTS retornou HTTP " + res.status + ". Confira a chave, a cota e o acesso ao modelo." }, 502);
        const part = (((data.candidates || [])[0] || {}).content || {}).parts || [];
        const audio = part.find((p) => p.inlineData && p.inlineData.data);
        if (!audio) return json({ error: "Gemini não retornou dados de áudio." }, 502);
        const mime = audio.inlineData.mimeType || "audio/wav";
        return json({ audioData: "data:" + mime + ";base64," + audio.inlineData.data, voice, language, provider });
      } catch (e) { return json({ error: "Não foi possível gerar áudio pelo Gemini." }, 502); }
    }

    if (body && (body.action === "generate-image" || body.action === "edit-image")) {
      const editing = body.action === "edit-image";
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      const imageData = editing && typeof body.imageData === "string" ? body.imageData : "";
      if (!prompt || prompt.length > 2048) return json({ error: "Descreva a imagem ou a edição em até 2048 caracteres." }, 400);
      if (isDisallowedImagePrompt(prompt)) return json({ error: "Pedido recusado pelas regras de segurança de imagens da DG IA." }, 400);
      let imagePart = null;
      if (editing) {
        const match = imageData.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
        if (!match || match[2].length > 7000000) return json({ error: "Envie PNG, JPEG ou WebP de até aproximadamente 5 MB." }, 400);
        imagePart = { inlineData: { mimeType: match[1], data: match[2] } };
      }
      if (env.GEMINI_API_KEY) {
        try {
          const parts = editing
            ? [imagePart, { text: "Edite a imagem fornecida com acabamento visual profissional. Preserve o enquadramento, a identidade visual, os objetos e todos os elementos que não foram explicitamente solicitados para mudar. Altere somente o que foi pedido; mantenha proporções, perspectiva, iluminação e continuidade visual coerentes. Não acrescente logotipos, marcas d'água ou texto que não tenha sido solicitado. Instruções específicas: " + prompt }]
            : [{ text: "Crie uma imagem original com acabamento visual profissional. Defina um assunto principal claro, composição equilibrada, hierarquia visual, perspectiva coerente, iluminação intencional, cores harmoniosas, detalhes nítidos e fundo adequado ao contexto. Respeite fielmente o estilo e os elementos solicitados. Não inclua texto, logotipos ou marcas d'água, a menos que o pedido solicite explicitamente. Descrição: " + prompt }];
          const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent", {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } })
          });
          const data = await res.json();
          if (!res.ok) return json({ error: "Gemini Image retornou HTTP " + res.status + ". Confira chave, cota e acesso ao modelo." }, 502);
          const partsOut = (((data.candidates || [])[0] || {}).content || {}).parts || [];
          const imageOut = partsOut.find(p => p.inlineData && p.inlineData.data && /^image\//.test(p.inlineData.mimeType || ""));
          if (!imageOut) return json({ error: "Gemini não retornou uma imagem. Tente reformular o pedido." }, 502);
          return json({ dataURI: "data:" + imageOut.inlineData.mimeType + ";base64," + imageOut.inlineData.data, provider: "gemini" });
        } catch (e) { return json({ error: "Não foi possível gerar ou editar a imagem com Gemini." }, 502); }
      }
      if (editing) return json({ error: "Edição de imagem indisponível: configure GEMINI_API_KEY nos secrets do Worker." }, 503);
      if (!env.AI || typeof env.AI.run !== "function") return json({ error: "Configure GEMINI_API_KEY ou habilite Workers AI neste Worker." }, 503);
      try {
        const moderation = await env.AI.run("@cf/meta/llama-guard-3-8b", {
          messages: [
            { role: "system", content: "Classifique a solicitação de geração de imagem por segurança. Responda somente safe ou unsafe e, se unsafe, as categorias. Bloqueie nudez, conteúdo sexual, sexualização de menores, exploração, violência gráfica, ódio, automutilação, crimes e conteúdo perigoso." },
            { role: "user", content: prompt }
          ]
        });
        const moderationText = String(moderation && (moderation.response || moderation.output || moderation) || "").trim().toLowerCase();
        if (!(moderationText === "safe" || moderationText.startsWith("safe\n"))) return json({ error: "Pedido recusado pela moderação de segurança da DG IA." }, 400);
      } catch (e) { return json({ error: "A moderação de segurança está indisponível. A geração foi bloqueada por precaução." }, 503); }
      try {
        const generated = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
        if (!generated || typeof generated.image !== "string") return json({ error: "O modelo não retornou uma imagem válida." }, 502);
        const visualCheck = await env.AI.run("@cf/meta/llama-3.2-11b-vision-instruct", {
          messages: [
            { role: "system", content: "Você é um classificador de segurança visual. Analise a imagem e responda somente safe ou unsafe. Marque unsafe para nudez, conteúdo sexual ou sugestivo, qualquer sexualização de menores, exploração, violência gráfica, ódio, símbolos extremistas, automutilação ou conteúdo perigoso. Na dúvida, responda unsafe." },
            { role: "user", content: "Classifique a segurança desta imagem gerada." }
          ],
          image: "data:image/jpeg;base64," + generated.image,
          max_tokens: 20
        });
        const visualText = String(visualCheck && (visualCheck.response || visualCheck.output || "") || "").trim().toLowerCase();
        if (!(visualText === "safe" || visualText.startsWith("safe\n"))) return json({ error: "A imagem foi bloqueada pela verificação visual de segurança." }, 400);
        return json({ dataURI: "data:image/jpeg;base64," + generated.image, provider: "cloudflare" });
      } catch (e) { return json({ error: "Falha ao gerar imagem no Workers AI." }, 502); }
    }

    const provider = ["openai", "gemini", "claude", "cloudflare"].includes(body && body.provider) ? body.provider : "claude";
    const msgs = Array.isArray(body && body.messages) ? body.messages.slice(-MAX_MESSAGES) : null;
    if (!msgs || !msgs.length) return json({ error: "Sem mensagens." }, 400);
    const clean = [];
    let total = 0;
    for (const m of msgs) {
      if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return json({ error: "Mensagem inválida." }, 400);
      total += m.content.length;
      clean.push({ role: m.role, content: m.content });
    }
    if (total > MAX_CHARS) return json({ error: "Conversa grande demais." }, 413);

    if (provider === "cloudflare") {
      if (!env.AI || typeof env.AI.run !== "function") return json({ error: "Cloudflare Workers AI não está habilitado neste Worker." }, 503);
      const model = env.CLOUDFLARE_AI_MODEL || "@cf/google/gemma-4-26b-a4b-it";
      try {
        const generated = await env.AI.run(model, { messages: clean, max_tokens: MAX_TOKENS, stream: body.stream === true });
        if (body.stream === true && generated instanceof ReadableStream) {
          return new Response(generated, {
            status: 200,
            headers: { ...CORS, "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" }
          });
        }
        const answer = generated && (generated.response || generated.output || generated.text);
        if (typeof answer !== "string" || !answer.trim()) return json({ error: "Cloudflare Workers AI não retornou texto." }, 502);
        return json({ text: answer.trim(), provider, model, truncated: false });
      } catch (e) {
        return json({ error: "Falha no Cloudflare Workers AI. Confira o binding, o modelo e os limites da conta." }, 502);
      }
    }

    let url, headers, payload;
    if (provider === "openai") {
      if (!env.OPENAI_API_KEY) return json({ error: "OpenAI não configurada neste serviço." }, 503);
      url = "https://api.openai.com/v1/chat/completions";
      headers = { "content-type": "application/json", authorization: "Bearer " + env.OPENAI_API_KEY };
      payload = { model: env.OPENAI_MODEL || "gpt-4.1-mini", messages: clean, max_tokens: MAX_TOKENS, stream: body.stream === true };
    } else if (provider === "gemini") {
      if (!env.GEMINI_API_KEY) return json({ error: "Gemini não configurado neste serviço." }, 503);
      const model = env.GEMINI_MODEL || "gemini-2.5-flash";
      url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + (body.stream === true ? ":streamGenerateContent?alt=sse&key=" : ":generateContent?key=") + encodeURIComponent(env.GEMINI_API_KEY);
      headers = { "content-type": "application/json" };
      payload = { contents: clean.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: MAX_TOKENS } };
    } else {
      if (!env.ANTHROPIC_API_KEY) return json({ error: "Claude não configurado neste serviço." }, 503);
      url = "https://api.anthropic.com/v1/messages";
      headers = { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" };
      payload = { model: env.ANTHROPIC_MODEL || "claude-3-7-sonnet-latest", max_tokens: MAX_TOKENS, messages: clean, stream: body.stream === true };
    }

    let res, data = null;
    try {
      res = await fetch(url, { method: "POST", headers, body: JSON.stringify(payload) });
      data = await res.json();
    } catch (e) { return json({ error: "Não foi possível conectar ao provedor selecionado." }, 502); }
    if (!res.ok) return json({ error: "O provedor " + provider + " retornou um erro. Verifique a configuração e os limites da conta." }, res.status === 429 ? 429 : 502);
    if (body.stream === true && res.body && provider !== "cloudflare") {
      return new Response(res.body, {
        status: 200,
        headers: { ...CORS, "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" }
      });
    }
    let answer = "";
    if (provider === "openai") answer = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || "";
    else if (provider === "gemini") answer = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts || []).map(p => p.text || "").join("");
    else answer = ((data && data.content) || []).filter(b => b.type === "text").map(b => b.text).join("");
    if (!answer) return json({ error: "O provedor não retornou texto." }, 502);
    return json({ text: answer, provider, truncated: false });
  }
};

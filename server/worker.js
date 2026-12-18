/**
 * Serviço de IA do DG Assistente (Cloudflare Worker).
 * A chave da Anthropic fica SÓ aqui, como segredo do Worker (ANTHROPIC_API_KEY).
 * O app chama este endereço e nunca vê a chave.
 *
 * Limites de segurança: tamanho da conversa, tamanho da resposta e, se o binding
 * RATE_LIMITER existir, limite de pedidos por IP.
 */
const MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 1024;
const MAX_MESSAGES = 20;
const MAX_CHARS = 12000;

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type"
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", ...CORS } });

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (request.method !== "POST") return json({ error: "Use POST." }, 405);
    if (env.RATE_LIMITER) {
      const ip = request.headers.get("cf-connecting-ip") || "anon";
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) return json({ error: "Muitas perguntas seguidas." }, 429);
    }

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: "JSON inválido." }, 400); }

    if (body && body.action === "generate-image") {
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      if (!prompt || prompt.length > 2048) return json({ error: "Descreva a imagem em até 2048 caracteres." }, 400);
      if (!env.AI || typeof env.AI.run !== "function") return json({ error: "Workers AI ainda não está habilitado neste Worker." }, 503);
      try {
        const generated = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt, steps: 4 });
        if (!generated || typeof generated.image !== "string") return json({ error: "O modelo não retornou uma imagem válida." }, 502);
        return json({ dataURI: "data:image/jpeg;base64," + generated.image });
      } catch (e) {
        return json({ error: "Falha ao gerar imagem no Workers AI." }, 502);
      }
    }

    if (!env.ANTHROPIC_API_KEY) return json({ error: "Serviço sem chave configurada." }, 503);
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

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: MAX_TOKENS, messages: clean })
    });
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) return json({ error: (data && data.error && data.error.message) || "Erro no serviço de IA." }, res.status === 429 ? 429 : 502);
    const text = ((data && data.content) || []).filter((b) => b.type === "text").map((b) => b.text).join("");
    return json({ text, truncated: !!(data && data.stop_reason === "max_tokens") });
  }
};

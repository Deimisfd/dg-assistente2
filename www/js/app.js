(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, "");
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) { if (c == null) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
    return e;
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem("jarvis:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("jarvis:" + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("jarvis:" + k); } catch (e) {} }
  };
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* ---------- estado ---------- */
  const DEFAULT_PERSONA = "Você é a DG IA, uma inteligência artificial pessoal educada, eficiente e clara. Responda no idioma definido nas configurações (ou acompanhe o idioma usado pelo usuário quando estiver em automático). Use respostas concisas, adequadas para serem faladas em voz alta.";
  const settings = Object.assign({ provider: "claude", name: "", persona: DEFAULT_PERSONA, speak: true, handsfree: true, language: "auto", voiceRegion: "pt-BR", voice: "", rate: 1, wake: false }, store.get("settings", {}));
  if (/Jarvis/.test(settings.persona)) settings.persona = settings.persona.replace(/Jarvis/g, "DG");
  let history = store.get("history", []).map((m) => Object.assign({}, m, { text: String(m.text || "").replace(/Jarvis/g, "DG") }));
  store.set("history", history);
  let enabled = store.get("enabled", {});
  let customs = store.get("customs", []);
  let prompts = store.get("prompts", []);
  let busy = false, speaking = false, status = "idle", pending = "";
  let wakeMode = false, wakeAck = false, wakeTimer = null, wakeFails = 0;
  const STANDALONE = !!document.querySelector('script[src="shim.js"]');
  let sample = null, dict = null, capsReady = false;
  const errors = [];

  const logEl = $("#log"), input = $("#cmd"), chip = $("#status"), orb = $("#orb"), hint = $("#hint");

  function logErr(msg) {
    errors.unshift(new Date().toLocaleTimeString("pt-BR") + "  " + msg);
    errors.length = Math.min(errors.length, 30);
    $("#errBox").textContent = errors.join("\n");
  }

  /* ---------- status ---------- */
  const LABEL = { idle: "Pronto", listening: "Ouvindo…", thinking: "Pensando…", speaking: "Falando…" };
  function setStatus(s) {
    status = s;
    chip.textContent = LABEL[s]; chip.dataset.state = s; orb.dataset.state = s;
  }

  /* ---------- mensagens ---------- */
  function renderMsg(m) {
    const body = h("div", { class: "body", text: m.text });
    if (typeof m.image === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(m.image)) {
      body.append(h("div", { class: "generated-image-wrap" }, h("img", { class: "generated-image", src: m.image, alt: "Imagem criada pela DG IA", loading: "lazy" })));
    }
    const wrap = h("div", { class: "msg " + m.role }, h("div", { class: "who", text: m.role === "user" ? (settings.name || "Você") : "DG IA" }), body);
    for (const l of m.links || []) {
      if (typeof l.url === "string" && /^https:\/\//.test(l.url)) wrap.append(h("a", { class: "lnk", href: l.url, target: "_blank", rel: "noopener noreferrer", text: l.label || l.url }));
    }
    logEl.append(wrap);
    wrap.scrollIntoView({ block: "end" });
    return { wrap, body };
  }
  function persist() { store.set("history", history.slice(-60).map(({ image, ...m }) => m)); }
  function push(role, text, links, image) {
    const m = { role, text, links: links || [] };
    if (typeof image === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(image)) m.image = image;
    history.push(m); persist();
    return Object.assign({ m }, renderMsg(m));
  }
  function updateSuggestions() { $("#suggestions").hidden = history.filter((m) => m.role === "user").length > 0; }

  /* ---------- fala ---------- */
  let voices = [];
  function detectLanguage(text) {
    if (settings.language === "pt-BR" || settings.language === "en-US") return settings.language;
    const s = " " + String(text || "").toLowerCase().replace(/[^a-záàâãéêíóôõúç ]/gi, " ") + " ";
    const en = (s.match(/\b(the|and|what|how|when|where|why|hello|please|thanks|you|your|is|are|can|could|would|do|does|i|we|they|this|that)\b/g) || []).length;
    const pt = (s.match(/\b(o|a|os|as|e|que|como|quando|onde|por|porque|olá|obrigado|você|vocês|é|são|pode|poderia|eu|nós|isso|essa|este|uma|um)\b/g) || []).length;
    return en > pt ? "en-US" : "pt-BR";
  }
  function normalizeLocale(lang) { return String(lang || "").toLowerCase().replace(/_/g, "-"); }
  function loadVoices() {
    const sel = $("#setVoice");
    if (!sel) return;
    const previous = settings.voice;
    sel.textContent = "";
    sel.append(h("option", { value: "", text: "Automática (melhor voz disponível)" }));
    if (!("speechSynthesis" in window)) {
      sel.append(h("option", { value: "", text: "Vozes do sistema indisponíveis" }));
      return;
    }
    voices = speechSynthesis.getVoices().slice().sort((a, b) => a.name.localeCompare(b.name));
    const isBrazilian = (v) => normalizeLocale(v.lang) === "pt-br";
    const matching = settings.voiceRegion === "all"
      ? voices
      : settings.voiceRegion === "other"
        ? voices.filter((v) => !isBrazilian(v))
        : voices.filter(isBrazilian);
    for (const v of matching) {
      const value = v.name + "|" + v.lang;
      sel.append(h("option", { value, text: v.name + " (" + v.lang + ")" }));
    }
    const selected = matching.find((v) => v.name + "|" + v.lang === previous || v.name === previous);
    settings.voice = selected ? selected.name + "|" + selected.lang : "";
    sel.value = settings.voice;
    const help = $("#voiceHelp");
    if (help) help.textContent = matching.length
      ? matching.length + " voz(es) encontrada(s) neste aparelho. No modo automático, a DG IA escolhe a melhor voz disponível neste dispositivo."
      : voices.length
        ? "Não há voz nessa região de idioma. Escolha “Todas as vozes instaladas” para ver as demais opções ou use o modo automático."
        : "Nenhuma voz foi listada pelo sistema. A DG IA tentará a voz padrão do navegador/sistema; se não houver mecanismo de fala instalado, será necessário ativar uma voz nas configurações do aparelho.";
    store.set("settings", settings);
  }
  function pickVoice(locale) {
    const wanted = normalizeLocale(locale);
    const allowed = settings.voiceRegion === "all"
      ? voices
      : settings.voiceRegion === "other"
        ? voices.filter((v) => normalizeLocale(v.lang) !== "pt-br")
        : voices.filter((v) => normalizeLocale(v.lang) === "pt-br");
    if (settings.voice) {
      const chosen = voices.find((v) => v.name + "|" + v.lang === settings.voice || v.name === settings.voice);
      if (chosen) return chosen;
    }
    const exact = voices.find((v) => normalizeLocale(v.lang) === wanted);
    if (exact) return exact;
    const base = wanted.split("-")[0];
    const sameLanguage = voices.find((v) => normalizeLocale(v.lang).split("-")[0] === base);
    if (sameLanguage) return sameLanguage;
    const preferred = allowed[0];
    if (preferred) return preferred;
    return voices[0] || null;
  }
  function speak(text, force) {
    if ((!settings.speak && !force) || !("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const clean = String(text).replace(/https?:\/\/\S+/g, "").replace(/[*_`#>]/g, "").trim();
      if (!clean) return;
      const locale = detectLanguage(clean);
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = locale; u.rate = Number(settings.rate) || 1;
      const v = pickVoice(locale);
      if (v) { u.voice = v; u.lang = v.lang; }
      if (!settings.voice) u.pitch = 0.95;
      speaking = true; setStatus("speaking");
      const done = () => { speaking = false; if (!busy && status === "speaking") setStatus("idle"); armWake(800); };
      u.onend = done; u.onerror = done;
      speechSynthesis.speak(u);
    } catch (e) { speaking = false; logErr("Fala: " + e.message); }
  }
  function beep() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(a.destination); o.start();
      setTimeout(() => { o.stop(); a.close(); }, 450);
    } catch (e) {}
  }

  /* ---------- IA ---------- */
  function persona() { return settings.persona + (settings.activePrompt ? "\nInstruções adicionais do prompt ativo: " + settings.activePrompt : "") + (settings.name ? " O usuário se chama " + settings.name + "." : ""); }
  function buildMessages() {
    const turns = history.filter((m) => m.text).slice(-14).map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
    while (turns.length && turns[0].role !== "user") turns.shift();
    const merged = [];
    for (const t of turns) {
      const l = merged[merged.length - 1];
      if (l && l.role === t.role) l.content += "\n" + t.content; else merged.push({ role: t.role, content: t.content });
    }
    if (!merged.length) return null;
    merged[0].content = "Instruções para você: " + persona() + "\nIdioma de resposta: " + (settings.language === "auto" ? "identifique e acompanhe o idioma do usuário; use português brasileiro ou inglês dos Estados Unidos conforme a conversa." : settings.language === "en-US" ? "inglês dos Estados Unidos (en-US)." : "português brasileiro (pt-BR).") + "\n\n" + merged[0].content;
    return merged;
  }
  function explain(e) {
    const c = e && e.code;
    if (c === "not_configured") return "A IA do DG ainda não está ligada: o serviço de IA não foi configurado. Os plugins e os comandos locais continuam funcionando.";
    if (c === "rate_limited") return "Muitas perguntas seguidas. Espere um pouco e tente de novo.";
    return "Não consegui falar com a IA agora. Tente novamente em instantes.";
  }
  async function callConfiguredAI(messages) {
    const endpoint = window.DG_CONFIG && String(window.DG_CONFIG.aiEndpoint || "").trim();
    if (!endpoint) {
      const error = new Error("O serviço remoto de IA não foi configurado. Defina DG_AI_ENDPOINT no ambiente de publicação.");
      error.code = "not_configured";
      throw error;
    }
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages }),
      signal: AbortSignal.timeout(60000)
    });
    let data = null;
    try { data = await response.json(); } catch (e) {}
    if (!response.ok) {
      const error = new Error((data && data.error) || "O serviço remoto de IA retornou um erro.");
      error.code = response.status === 429 ? "rate_limited" : "remote_error";
      throw error;
    }
    if (!data || typeof data.text !== "string") throw new Error("Resposta inválida do serviço de IA.");
    return data.text.trim();
  }
  async function askLLM() {
    const msgs = buildMessages();
    if (!msgs) return;
    const b = push("assistant", "…");
    try {
      let final = "";
      if (sample) {
        const r = await sample(msgs, { cache: false, onText: ({ text }) => { if (text) b.body.textContent = text; } });
        final = (r && r.text || "").trim();
      } else {
        final = await callConfiguredAI(msgs);
      }
      final = final || "Não tenho uma resposta para isso.";
      b.m.text = final; b.body.textContent = final; persist(); speak(final);
    } catch (e) {
      logErr("IA: " + (e && (e.code || "") + " " + (e && e.message || e)));
      const msg = explain(e);
      b.m.text = msg; b.body.textContent = msg; persist(); speak(msg);
    }
  }
  async function ask(prompt) {
    const messages = [{ role: "user", content: "Instruções da DG IA: " + persona() + "\n\nTarefa: " + prompt }];
    if (sample) {
      const r = await sample(messages, { cache: false });
      return (r && r.text || "").trim();
    }
    return callConfiguredAI(messages);
  }
  async function generateImage(prompt) {
    const endpoint = window.DG_CONFIG && String(window.DG_CONFIG.aiEndpoint || "").trim();
    if (!endpoint) throw new Error("O serviço Cloudflare ainda não foi configurado no aplicativo.");
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "generate-image", prompt: String(prompt || "").trim() })
    });
    let data = null;
    try { data = await response.json(); } catch (e) {}
    if (!response.ok) throw new Error((data && data.error) || "Não foi possível gerar a imagem.");
    if (!data || typeof data.dataURI !== "string" || !/^data:image\/(jpeg|png);base64,/.test(data.dataURI)) throw new Error("O serviço retornou uma imagem em formato inválido.");
    return data.dataURI;
  }

  /* ---------- plugins ---------- */
  const store2 = (id) => ({ get: (k, d) => store.get("p:" + id + ":" + k, d), set: (k, v) => store.set("p:" + id + ":" + k, v) });
  const SITES = { youtube: "https://www.youtube.com", google: "https://www.google.com", gmail: "https://mail.google.com", maps: "https://maps.google.com", mapas: "https://maps.google.com", wikipedia: "https://pt.wikipedia.org", github: "https://github.com", whatsapp: "https://web.whatsapp.com", spotify: "https://open.spotify.com", netflix: "https://www.netflix.com", "prime video": "https://www.primevideo.com", "disney+": "https://www.disneyplus.com", max: "https://www.max.com", crunchyroll: "https://www.crunchyroll.com", twitch: "https://www.twitch.tv", "youtube music": "https://music.youtube.com", "apple music": "https://music.apple.com", deezer: "https://www.deezer.com", tidal: "https://tidal.com", soundcloud: "https://soundcloud.com", "amazon music": "https://music.amazon.com", paramount: "https://www.paramountplus.com", "globoplay": "https://globoplay.globo.com", "mubi": "https://mubi.com", "pluto tv": "https://pluto.tv", "discovery+": "https://www.discoveryplus.com", "telecine": "https://www.telecine.com.br", "crackle": "https://www.crackle.com", instagram: "https://www.instagram.com", twitter: "https://x.com", x: "https://x.com", linkedin: "https://www.linkedin.com" };
  const WORDS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, quinze: 15, vinte: 20, trinta: 30 };

  function toExpr(t) {
    let s = norm(t).replace(/quanto (e|fica|da)|calcul(e|a|ar)|qual (e )?o resultado de|resultado de|\?|=/g, " ");
    s = s.replace(/elevado a/g, "**").replace(/multiplicado por|vezes/g, "*").replace(/dividido por|dividido/g, "/").replace(/\bmais\b/g, "+").replace(/\bmenos\b/g, "-").replace(/\bx\b|×/g, "*").replace(/÷/g, "/").replace(/\^/g, "**").replace(/(\d),(\d)/g, "$1.$2").trim();
    return /^[\d\s+\-*/().]+$/.test(s) && /\d/.test(s) && /[+\-*/]/.test(s.replace(/^\s*-/, "")) ? s : null;
  }
  function parseDuration(t) {
    let s = norm(t).replace(/meia hora/g, "30 minutos").replace(/\b(um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze|vinte|trinta)\b/g, (w) => WORDS[w]);
    const m = s.match(/(\d+(?:[.,]\d+)?)\s*(segundos?|seg|s|minutos?|min|horas?|h)\b/);
    if (!m) return null;
    const n = parseFloat(m[1].replace(",", ".")), u = m[2];
    const secs = /^(s|seg)/.test(u) ? n : /^(m)/.test(u) ? n * 60 : n * 3600;
    return secs > 0 && secs <= 86400 ? Math.round(secs) : null;
  }
  const fmtDur = (s) => s >= 3600 ? (s / 3600).toLocaleString("pt-BR") + " hora(s)" : s >= 60 ? (s / 60).toLocaleString("pt-BR") + " minuto(s)" : s + " segundo(s)";

  function currentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) { reject(new Error("Este aparelho ou navegador não oferece localização neste ambiente.")); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        (err) => reject(new Error(err && err.code === 1 ? "Permissão de localização negada. Você pode permitir o acesso nas configurações do aparelho." : "Não consegui obter sua localização. Confira o GPS, a conexão e tente novamente.")),
        { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
      );
    });
  }
  function mapsSearchUrl(query, position) {
    const q = position ? String(query || "lugares") + " perto de " + position.latitude + "," + position.longitude : query;
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q || "Google Maps");
  }
  function mapsDirectionsUrl(destination, position) {
    let url = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination);
    if (position) url += "&origin=" + encodeURIComponent(position.latitude + "," + position.longitude);
    return url;
  }

  const BUILTINS = [
    { id: "streaming-catalogo", name: "Música, filmes e séries (atalhos)", description: "Abre plataformas oficiais e pesquisa conteúdo quando o serviço oferece uma URL de busca. Não acessa contas nem reproduz conteúdo dentro da DG IA.", examples: ["Pesquisar música no Spotify", "Pesquisar artista no Apple Music", "Buscar música no Deezer", "Abrir TIDAL", "Pesquisar no SoundCloud", "Buscar filme na Netflix", "Abrir Globoplay", "Pesquisar na Paramount+"],
      match: (t) => /^(abrir|abra|acesse|pesquise|pesquisar|buscar|busque|procure|encontre|ouvir|assistir)\b.*\b(spotify|apple music|deezer|tidal|soundcloud|amazon music|youtube music|netflix|prime video|disney\+?|max|hbo|globoplay|paramount\+?|mubi|pluto tv|discovery\+?|telecine|crunchyroll|twitch)\b/i.test(String(t || "")),
      run: (t) => {
        const raw = String(t || "").trim();
        const n = norm(raw);
        const catalog = [
          ["apple music","Apple Music","https://music.apple.com","https://music.apple.com/us/search?term="],
          ["amazon music","Amazon Music","https://music.amazon.com","https://music.amazon.com/search/"],
          ["youtube music","YouTube Music","https://music.youtube.com","https://music.youtube.com/search?q="],
          ["soundcloud","SoundCloud","https://soundcloud.com","https://soundcloud.com/search?q="],
          ["spotify","Spotify","https://open.spotify.com","https://open.spotify.com/search/"],
          ["deezer","Deezer","https://www.deezer.com","https://www.deezer.com/search/"],
          ["tidal","TIDAL","https://tidal.com","https://tidal.com/search?q="],
          ["prime video","Prime Video","https://www.primevideo.com","https://www.primevideo.com/search/ref=atv_nb_sr?phrase="],
          ["disney+","Disney+","https://www.disneyplus.com","https://www.disneyplus.com/search"],
          ["disney","Disney+","https://www.disneyplus.com","https://www.disneyplus.com/search"],
          ["netflix","Netflix","https://www.netflix.com","https://www.netflix.com/search?q="],
          ["globoplay","Globoplay","https://globoplay.globo.com","https://globoplay.globo.com/busca/"],
          ["paramount+","Paramount+","https://www.paramountplus.com","https://www.paramountplus.com/search/"],
          ["max","Max","https://www.max.com","https://www.max.com/search?query="],
          ["mubi","MUBI","https://mubi.com","https://mubi.com/search?query="],
          ["pluto tv","Pluto TV","https://pluto.tv","https://pluto.tv"],
          ["discovery+","Discovery+","https://www.discoveryplus.com","https://www.discoveryplus.com"],
          ["telecine","Telecine","https://www.telecine.com.br","https://www.telecine.com.br"],
          ["crunchyroll","Crunchyroll","https://www.crunchyroll.com","https://www.crunchyroll.com/search?q="],
          ["twitch","Twitch","https://www.twitch.tv","https://www.twitch.tv/search?term="]
        ];
        const item = catalog.find(([key]) => n.includes(norm(key)));
        if (!item) return "Não reconheci essa plataforma.";
        const [key,label,home,searchBase] = item;
        let query = raw.replace(/^(abrir|abra|acesse|pesquise|pesquisar|buscar|busque|procure|encontre|ouvir|assistir)\s*/i,"");
        const pos = norm(query).indexOf(norm(key));
        if (pos >= 0) query = (query.slice(0,pos) + query.slice(pos+key.length)).trim();
        query = query.replace(/^(no|na|em|do|da|pelo|pela)\s*/i,"").trim();
        const searching = query.length > 0;
        const url = !searching ? home :
          key === "deezer" ? searchBase + encodeURIComponent(query) :
          key === "disney" || key === "disney+" || key === "pluto tv" || key === "discovery+" || key === "telecine" ? home :
          searchBase + encodeURIComponent(query);
        return { text: searching ? "Pesquisa preparada para " + label + ". Continue no site oficial." : "Abrindo a página oficial de " + label + ".", links: [{ label: searching ? "Pesquisar em " + label : "Abrir " + label, url }] };
      } },
    { id: "servicos-digitais", name: "GitHub, Spotify e plataformas de streaming", description: "Abre serviços oficiais e prepara pesquisas de repositórios, músicas, filmes, séries, canais e transmissões. São atalhos de navegação; não acessam contas nem reproduzem conteúdo dentro do DG.", examples: ["Pesquisar projetos JavaScript no GitHub", "Buscar música no Spotify", "Procurar uma série na Netflix", "Abrir Prime Video", "Abrir Disney+", "Buscar canais na Twitch"],
      match: (t) => /^(abrir|abra|acesse|pesquise|pesquisar|buscar|busque|procure|encontre|tocar|ouvir|assistir)\b.*\b(github|spotify|netflix|prime video|disney ?\+|max|crunchyroll|twitch|youtube music)\b/i.test(String(t || "")),
      run: (t) => {
        const raw = String(t || "").trim();
        const n = norm(raw);
        const services = [
          ["prime video", "Prime Video", "https://www.primevideo.com", (q) => "https://www.primevideo.com/search/ref=atv_nb_sr?phrase=" + encodeURIComponent(q)],
          ["disney+", "Disney+", "https://www.disneyplus.com", (q) => "https://www.disneyplus.com/search"],
          ["disney", "Disney+", "https://www.disneyplus.com", (q) => "https://www.disneyplus.com/search"],
          ["crunchyroll", "Crunchyroll", "https://www.crunchyroll.com", (q) => "https://www.crunchyroll.com/search?q=" + encodeURIComponent(q)],
          ["youtube music", "YouTube Music", "https://music.youtube.com", (q) => "https://music.youtube.com/search?q=" + encodeURIComponent(q)],
          ["spotify", "Spotify", "https://open.spotify.com", (q) => "https://open.spotify.com/search/" + encodeURIComponent(q)],
          ["netflix", "Netflix", "https://www.netflix.com", (q) => "https://www.netflix.com/search?q=" + encodeURIComponent(q)],
          ["github", "GitHub", "https://github.com", (q) => "https://github.com/search?q=" + encodeURIComponent(q) + "&type=repositories"],
          ["twitch", "Twitch", "https://www.twitch.tv", (q) => "https://www.twitch.tv/search?term=" + encodeURIComponent(q)],
          ["max", "Max", "https://www.max.com", (q) => "https://www.max.com/search?query=" + encodeURIComponent(q)]
        ];
        const found = services.find(([key]) => n.includes(norm(key)));
        if (!found) return "Não reconheci a plataforma. Tente GitHub, Spotify, Netflix, Prime Video, Disney+, Max, Crunchyroll, Twitch ou YouTube Music.";
        const [key, label, home, searchUrl] = found;
        let query = raw.replace(/^(abrir|abra|acesse|pesquise|pesquisar|buscar|busque|procure|encontre|tocar|ouvir|assistir)\s*/i, "");
        const at = norm(query).indexOf(norm(key));
        if (at >= 0) query = query.slice(0, at) + query.slice(at + key.length);
        query = query.replace(/^\s*(no|na|em|pelo|pela|do|da)\s*/i, "").replace(/^\s*(por|sobre)\s*/i, "").trim();
        const searching = !!query && !/^(site|plataforma|servico)$/i.test(query);
        const url = searching ? searchUrl(query) : home;
        return { text: searching ? "Pesquisa pronta no " + label + ". Abra o link para continuar no serviço oficial." : "Link oficial do " + label + " pronto para abrir.", links: [{ label: searching ? "Pesquisar no " + label + ": " + query : "Abrir " + label, url }] };
      } },
    { id: "google-maps", name: "Google Maps e localização", description: "Pesquisa lugares, encontra opções próximas e abre rotas no Google Maps. A localização só é solicitada quando você pede algo baseado em sua posição.", examples: ["Restaurantes perto de mim", "Como chegar ao centro de Curitiba", "Abrir Google Maps"],
      match: (t) => /\b(perto de mim|proximo de mim|proximos de mim|nas proximidades|ao meu redor|minha localizacao|onde estou|como chegar|rota para|tracar rota|trajeto para|google maps|google mapas|abrir mapas)\b/.test(norm(t)) || /\b(pesquise|encontre|procure|mostre)\b.*\b(perto|proximo|proximos)\b/.test(norm(t)),
      run: async (t) => {
        const raw = String(t || "").trim();
        const n = norm(raw);
        const isRoute = /\b(como chegar|rota para|tracar rota|trajeto para)\b/.test(n);
        const isCurrent = /\b(perto de mim|proximo de mim|proximos de mim|nas proximidades|ao meu redor|minha localizacao|onde estou)\b/.test(n);
        const destination = raw
          .replace(/^(por favor[, ]*)?(como chegar|rota para|tracar rota|trajeto para|me leve para|navegue para)\\s*/i, "")
          .replace(/\b(perto de mim|proximo de mim|proximos de mim|nas proximidades|ao meu redor)\b/ig, "")
          .replace(/\b(pesquise|encontre|procure|mostre|lugares|locais)\b/ig, "")
          .replace(/\b(google maps|google mapas|abrir mapas|no mapa|no google maps)\b/ig, "")
          .trim();
        if (/^(abrir )?(google maps|google mapas|mapas)?$/i.test(norm(raw).trim()) || !destination) {
          return { text: "Abrindo o Google Maps. Para pesquisar, diga por exemplo: “farmácias perto de mim” ou “como chegar ao centro”.", links: [{ label: "Abrir Google Maps", url: "https://www.google.com/maps" }] };
        }
        if (!isCurrent && !isRoute) {
          return { text: "Encontrei a pesquisa para abrir no Google Maps. O aplicativo mostrará os resultados disponíveis.", links: [{ label: "Pesquisar no Google Maps: " + destination, url: mapsSearchUrl(destination) }] };
        }
        try {
          const position = await currentPosition();
          if (isRoute) return { text: "Localização obtida com sua autorização. Abra o Google Maps para ver a rota até " + destination + ".", links: [{ label: "Ver rota no Google Maps", url: mapsDirectionsUrl(destination, position) }] };
          const search = destination || "lugares";
          return { text: "Usei sua localização apenas para montar esta pesquisa. Ela não é salva no histórico do DG. Veja os resultados próximos no Google Maps.", links: [{ label: "Ver " + search + " perto de mim", url: mapsSearchUrl(search, position) }] };
        } catch (e) {
          if (isRoute) return { text: e.message + " Vou abrir a rota sem definir sua origem; você poderá escolher o ponto de partida no Google Maps.", links: [{ label: "Definir rota no Google Maps", url: mapsDirectionsUrl(destination, null) }] };
          return { text: e.message + " Você ainda pode pesquisar no Google Maps sem compartilhar sua localização.", links: [{ label: "Pesquisar no Google Maps", url: mapsSearchUrl(destination || "lugares") }] };
        }
      } },
    { id: "ajuda", name: "Ajuda", description: "Lista o que o DG sabe fazer.", examples: ["O que você faz?"],
      match: (t) => /\b(ajuda|comandos)\b|o que voce (faz|sabe)/.test(norm(t)),
      run: () => "Posso fazer isto:\n" + activePlugins().map((p) => "• " + p.name + (p.description ? ": " + p.description : "")).join("\n") + "\n• Conversar sobre qualquer assunto, usando a IA." },
    { id: "limpar", name: "Limpar conversa", description: "Apaga o histórico da tela.", examples: ["Limpar conversa"],
      match: (t) => /^(limpar|apagar|limpa|apaga) (a )?(conversa|tela|chat)/.test(norm(t)),
      run: () => { history = []; persist(); logEl.textContent = ""; updateSuggestions(); return "Conversa limpa."; } },
    { id: "relogio", name: "Hora e data", description: "Diz a hora e a data de hoje.", examples: ["Que horas são?", "Que dia é hoje?"],
      match: (t) => /\bque horas\b|\bhoras sao\b|\bhora atual\b|\bque dia\b|\bdata de hoje\b|\bdia da semana\b|\bqual (e )?a data\b/.test(norm(t)),
      run: (t) => /\bdia\b|\bdata\b/.test(norm(t)) && !/\bhoras?\b/.test(norm(t))
        ? "Hoje é " + new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + "."
        : "Agora são " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "." },
    { id: "calculadora", name: "Calculadora", description: "Faz contas simples, por escrito ou por voz.", examples: ["Quanto é 15 vezes 8?", "120 dividido por 5"],
      match: (t) => toExpr(t) !== null,
      run: (t) => {
        const ex = toExpr(t);
        let v; try { v = Function('"use strict";return (' + ex + ")")(); } catch (e) { return "Não consegui entender essa conta."; }
        if (!isFinite(v)) return "Essa conta não tem resultado, por exemplo uma divisão por zero.";
        return "O resultado é " + v.toLocaleString("pt-BR", { maximumFractionDigits: 6 }) + ".";
      } },
    { id: "timer", name: "Timer", description: "Avisa com voz e som quando o tempo acabar (a página precisa ficar aberta).", examples: ["Timer de 5 minutos", "Me avise em 30 segundos"],
      match: (t) => /\b(timer|cronometro|temporizador|daqui a|me avis[ae] em|me lembr[ae] em)\b/.test(norm(t)),
      run: (t) => {
        const s = parseDuration(t);
        if (!s) return "Diga o tempo, por exemplo: timer de 5 minutos.";
        const label = fmtDur(s);
        setTimeout(() => { beep(); const msg = "Seu timer de " + label + " acabou."; push("assistant", msg); speak(msg); }, s * 1000);
        return "Timer de " + label + " iniciado.";
      } },
    { id: "notas", name: "Anotações", description: "Guarda e lista notas neste navegador.", examples: ["Anota comprar café", "Minhas notas", "Apagar notas"],
      match: (t) => /^(anota|anote|salva|salve|lembre-me de|me lembra de)\b|\b(minhas )?(notas|anotacoes)\b/.test(norm(t)),
      run: (t) => {
        const n = norm(t), notes = store.get("notes", []);
        if (/(apaga|apagar|limpa|limpar)\b.*\b(notas|anotacoes)/.test(n)) { store.set("notes", []); return "Anotações apagadas."; }
        if (/^(anota|anote|salva|salve|lembre-me de|me lembra de)\b/.test(n)) {
          const txt = t.replace(/^\s*\S+(\s+de)?\s+/i, "").trim();
          if (!txt) return "O que devo anotar?";
          notes.push(txt); store.set("notes", notes); return "Anotado: " + txt + ".";
        }
        return notes.length ? "Suas notas:\n" + notes.map((x, i) => (i + 1) + ". " + x).join("\n") : "Você ainda não tem notas.";
      } },
    { id: "musica", name: "Música em streaming", description: "Abre a busca da música em um streaming compatível; a reprodução é controlada pelo próprio serviço.", examples: ["Tocar música de Ana Castela no Spotify", "Buscar música no YouTube Music"],
      match: (t) => /\b(tocar|toque|toca|reproduzir|reproduza|colocar|coloque|poe)\b.*\b(musica|playlist|som)\b/.test(norm(t)),
      run: async (t) => {
        const n = norm(t);
        const provider = /youtube music/.test(n) ? "youtube_music" : /apple music/.test(n) ? "apple_music" : /deezer/.test(n) ? "deezer" : /youtube/.test(n) ? "youtube" : "spotify";
        let query = t.replace(/^.*?\b(?:musica|playlist|som)\b\s*(?:de|do|da|dos|das)?\s*/i, "");
        query = query.replace(/\s+(?:no|na|pelo|pela)\s+(?:spotify|youtube music|youtube|apple music|deezer)\s*$/i, "").trim();
        if (!query) return "Qual música ou artista você quer procurar?";
        const r = await window.DG_DEVICE.playMusic(query, provider);
        if (!r || !r.ok) return (r && r.error) || "Não consegui abrir o streaming.";
        return "Abri a busca de “" + query + "” no streaming escolhido. A reprodução é controlada pelo próprio serviço.";
      } },
    { id: "roteiros", name: "Criar roteiros", description: "Cria roteiros estruturados para vídeos, Shorts, Reels, TikTok e apresentações usando o serviço de IA configurado.", examples: ["Criar roteiro de 5 minutos para YouTube", "Criar roteiro curto para TikTok"],
      match: (t) => /\b(criar|escrever|montar|fazer|produzir)\b.*\b(roteiro|script|shorts|reels|video|videos|apresentacao)\b/.test(norm(t)),
      run: async (t, ctx) => await ctx.ask("Atue como roteirista profissional. Crie um roteiro original com título, objetivo, público, duração estimada, cenas numeradas, descrição visual, narração natural em português brasileiro, textos na tela, transições e encerramento. Adapte o formato e a duração pedidos. Não invente fatos; marque informações que precisam de verificação. Pedido: " + t) },
    { id: "apps", name: "Abrir aplicativos", description: "Abre aplicativos compatíveis instalados no dispositivo.", examples: ["Abrir Spotify", "Abrir calculadora", "Abrir WhatsApp"],
      match: (t) => /^(abrir|abre|abra|iniciar|inicie|executar|execute)\b/.test(norm(t)),
      run: async (t) => {
        const target = norm(t).replace(/^(abrir|abre|abra|iniciar|inicie|executar|execute)\s+(?:o\s+|a\s+|app\s+|aplicativo\s+|do\s+|da\s+)?/, "").trim();
        const aliases = {
          "calculadora":"calculator","calculadora do windows":"calculator","calculator":"calculator","terminal":"terminal","terminal do linux":"terminal",
          "bloco de notas":"notepad","notepad":"notepad","explorador de arquivos":"explorer","arquivos":"explorer","explorer":"explorer",
          "microsoft edge":"edge","edge":"edge","chrome":"chrome","google chrome":"chrome",
          "spotify":"spotify","whatsapp":"whatsapp","discord":"discord","steam":"steam","instagram":"instagram","tiktok":"tiktok",
          "youtube":"youtube","youtube music":"youtube_music","gmail":"gmail","google maps":"maps","maps":"maps","netflix":"netflix"
        };
        const key = aliases[target];
        if (!key) return "Ainda não tenho abertura direta integrada para “" + target + "”.";
        const r = await window.DG_DEVICE.openApp(key);
        return r && r.ok ? "Comando enviado para abrir " + target + "." : ((r && r.error) || "Não consegui abrir esse aplicativo.");
      } },
    { id: "web", name: "Abrir sites e buscar", description: "Gera um link para abrir um site ou pesquisar.", examples: ["Abrir YouTube", "Pesquise receita de pão"],
      match: (t) => /^(abr(a|ir|e)|acesse|ir para|va para|buscar|busque|pesquise|pesquisar|procure|procurar)\b/.test(norm(t)),
      run: (t) => {
        const rest = t.replace(/^\s*\S+(\s+(o|a|no|na|para|pelo|pela|por))?\s+/i, "").trim();
        const key = norm(rest).replace(/[^a-z0-9]/g, "");
        const isOpen = /^(abr|acesse|ir|va)/.test(norm(t));
        if (isOpen && SITES[key]) return { text: "Pronto. Toque no link para abrir " + rest + ".", links: [{ label: "Abrir " + rest, url: SITES[key] }] };
        if (!rest) return "O que devo abrir ou pesquisar?";
        return { text: "Pesquisa pronta. Toque no link para ver os resultados.", links: [{ label: "Pesquisar: " + rest, url: "https://www.google.com/search?q=" + encodeURIComponent(rest) }] };
      } },
    { id: "imagens-ia", name: "Criar imagens com IA", description: "Gera imagens a partir de uma descrição usando Cloudflare Workers AI.", examples: ["Criar imagem de uma cidade futurista azul", "Gerar uma ilustração de um robô amigável"],
      match: (t) => /\b(criar|crie|gerar|gere|desenhar|desenhe|fazer|faça)\b.*\b(imagem|imagens|ilustração|ilustrações|desenho|desenhos|foto|fotografia)\b/i.test(t),
      run: async (t, ctx) => {
        const prompt = t.replace(/^\s*(?:por favor[, ]*)?(?:criar|crie|gerar|gere|desenhar|desenhe|fazer|faça)\s+(?:uma?\s+)?(?:imagem|imagens|ilustração|ilustrações|desenho|desenhos|foto|fotografia)\s*(?:de|do|da|dos|das|sobre|com)?\s*/i, "").trim();
        if (!prompt) return "Descreva a imagem que você quer criar. Exemplo: criar imagem de uma cidade futurista azul.";
        const image = await ctx.generateImage(prompt);
        return { text: "Imagem gerada a partir da sua descrição.", image };
      } }
  ];

  const TEMPLATE = `{
  name: "Saudação",
  description: "Responde quando você diz bom dia, boa tarde ou boa noite.",
  examples: ["Bom dia"],
  match: /^(bom dia|boa tarde|boa noite)/i,
  run: (texto, ctx) => {
    const vezes = ctx.store.get("vezes", 0) + 1;
    ctx.store.set("vezes", vezes);
    return texto.trim() + "! Esta é a saudação número " + vezes + " de hoje.";
  }
}`;

  function compile(code) {
    const o = Function('"use strict";return (' + code + "\n)")();
    if (!o || typeof o !== "object") throw new Error("O plugin precisa ser um objeto { ... }.");
    if (!o.name || typeof o.name !== "string") throw new Error('Falta o campo "name".');
    if (!(o.match instanceof RegExp) && typeof o.match !== "function") throw new Error('"match" deve ser uma expressão regular ou uma função.');
    if (typeof o.run !== "function") throw new Error('Falta a função "run".');
    return o;
  }
  function customPlugins() {
    const out = [];
    for (const c of customs) {
      try { const p = compile(c.code); p.id = c.id; p.custom = true; p.examples = p.examples || []; out.push(p); }
      catch (e) { logErr("Plugin " + c.id + ": " + e.message); out.push({ id: c.id, custom: true, broken: e.message, name: "Plugin com erro", match: () => false, run: () => "", examples: [] }); }
    }
    return out;
  }
  const isOn = (p) => enabled[p.id] !== false;
  let customCache = customPlugins();
  const allPlugins = () => customCache.concat(BUILTINS);
  const activePlugins = () => allPlugins().filter((p) => isOn(p) && !p.broken);

  const ctx = () => ({ nome: settings.name, ask, generateImage, speak: (t) => speak(t, true), norm });

  async function route(text) {
    for (const p of activePlugins()) {
      let hit = false;
      try { hit = typeof p.match === "function" ? !!p.match(text) : p.match.test(text); }
      catch (e) { logErr('Plugin "' + p.name + '" (match): ' + e.message); }
      if (!hit) continue;
      try {
        const c = Object.assign(ctx(), { store: store2(p.id) });
        const r = await p.run(text, c);
        if (r != null && r !== "") { reply(r); return; }
      } catch (e) {
        logErr('Plugin "' + p.name + '": ' + e.message);
        reply('O plugin "' + p.name + '" falhou: ' + e.message);
        return;
      }
    }
    await askLLM();
  }
  function reply(r) {
    const text = typeof r === "string" ? r : String(r.text || "");
    push("assistant", text, typeof r === "object" ? r.links : [], typeof r === "object" ? r.image : null);
    speak(text);
  }
  async function send(text) {
    text = String(text || "").trim();
    if (!text || busy) return;
    busy = true; pending = "";
    try { speechSynthesis.cancel(); } catch (e) {}
    speaking = false;
    input.value = "";
    push("user", text); updateSuggestions();
    setStatus("thinking");
    try { await route(text); }
    catch (e) { logErr("Falha geral: " + e.message); reply("Algo deu errado. Tente de novo."); }
    finally { busy = false; if (!speaking) setStatus("idle"); armWake(800); }
  }

  /* ---------- modo "DG": ouvir sempre e acordar pelo nome ---------- */
  function armWake(delay) {
    clearTimeout(wakeTimer);
    if (!settings.wake || !dict) return;
    wakeTimer = setTimeout(() => {
      if (busy || speaking || status !== "idle") { armWake(1500); return; }
      wakeMode = true;
      dict.start().then(() => { wakeFails = 0; }).catch((e) => {
        wakeFails++; wakeMode = false;
        logErr("Escuta: " + (e && (e.code || e.message)));
        if (wakeFails >= 3 || (e && e.code === "not_granted")) {
          settings.wake = false; store.set("settings", settings); $("#setWake").checked = false;
          hint.classList.add("warn"); hint.textContent = "Não consegui ficar ouvindo. Desliguei o modo DG; você pode ligar de novo em Ajustes.";
        } else armWake(2000);
      });
    }, delay == null ? 500 : delay);
  }
  function handleWake(text) {
    const m = text.match(/(?:^|[\s,.!?])(d\.?\s?g\.?|d[eê]\s?g[eê]|d[eê]\s?j[eê]|di\s?g[ií])(?=$|[\s,.!?])[,!.\s]*(.*)$/i);
    if (!m) return;
    wakeMode = false;
    const cmd = (m[2] || "").trim();
    if (cmd) { pending = cmd; input.value = cmd; }
    else { beep(); wakeAck = true; }
  }

  /* ---------- voz de entrada ---------- */
  function startMic() {
    if (!dict) {
      hint.classList.add("warn");
      hint.textContent = capsReady
        ? "O microfone não iniciou" + (window.__dgDictErr ? " (" + window.__dgDictErr + ")" : "") + ". Toque no campo e use o ícone de microfone do teclado."
        : "Ainda preparando a voz. Toque de novo em um segundo.";
      if (capsReady) input.focus();
      return;
    }
    hint.classList.remove("warn");
    wakeMode = false;
    try { speechSynthesis.cancel(); } catch (e) {}
    dict.start().catch((e) => {
      logErr("Ditado: " + (e && (e.code || e.message)));
      hint.classList.add("warn");
      hint.textContent = e && e.code === "not_granted" ? "Permissão do microfone negada. Libere o acesso nas configurações do aparelho." : "Não consegui iniciar o microfone" + (e && e.message ? ": " + e.message : ".") + " Confira as permissões e tente novamente.";
      input.focus();
    });
  }
  window.__dgStartMic = startMic;
  orb.addEventListener("click", () => {
    if (status === "listening") {
      if (wakeMode) { wakeMode = false; hint.textContent = "Pode falar o comando."; return; }
      dict && dict.stop().catch(() => {});
    } else if (!busy) startMic();
  });
  $("#form").addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });

  async function initCaps() {
    try { if (window.claude && claude.use) sample = await claude.use("sample"); } catch (e) { logErr("sample: " + e.message); }
    try {
      if (window.claude && claude.use) dict = await claude.use("dictation");
      if (dict) {
        if (dict.setLanguage) dict.setLanguage(settings.language === "en-US" ? "en-US" : "pt-BR");
        dict.onPartial(({ text }) => { input.value = text; });
        dict.onFinal(({ text }) => {
          if (!text || !text.trim()) return;
          if (wakeMode) { handleWake(text); return; }
          if (settings.handsfree) { pending = (pending + " " + text).trim(); input.value = pending; dict.stop().catch(() => {}); }
          else { input.value = (input.value + " " + text).trim(); }
        });
        dict.onState(({ state, reason, message }) => {
          if (state === "listening") { setStatus("listening"); hint.textContent = wakeMode ? "Diga “DG” para me chamar." : "Estou ouvindo. Fale o comando."; }
          else {
            if (status === "listening") setStatus("idle");
            hint.classList.remove("warn"); hint.textContent = "Toque no círculo para falar ou digite abaixo.";
            if (reason === "error") { hint.classList.add("warn"); hint.textContent = "Não consegui entender o áudio" + (message ? " (" + message + ")" : "") + ". Na primeira vez, confira a internet: o modelo de voz precisa ser baixado."; }
            if (!hint.classList.contains("warn") && settings.wake) hint.textContent = "Diga “DG” ou toque no círculo.";
            if (pending) send(pending);
            else if (wakeAck) { wakeAck = false; hint.textContent = "Pois não? Estou ouvindo."; startMic(); }
            else if (settings.wake) armWake(reason === "error" ? 2000 : 300);
          }
        });
      } else {
        hint.classList.add("warn");
        hint.textContent = "Microfone do site indisponível aqui. Toque no campo e use o microfone do teclado; as respostas continuam em voz alta.";
      }
    } catch (e) { window.__dgDictErr = String((e && e.message) || e); logErr("dictation: " + window.__dgDictErr); }
    if (!sample) logErr("IA indisponível nesta visualização.");
    capsReady = true;
    if (dict && STANDALONE) { $("#wakeRow").hidden = false; if (settings.wake) armWake(1500); }
  }

  /* ---------- interface: plugins ---------- */
  function renderPlugins() {
    const box = $("#pluginList"); box.textContent = "";
    for (const p of allPlugins()) {
      const sw = h("input", { type: "checkbox", id: "pl-" + p.id, "aria-label": "Ativar " + p.name });
      sw.checked = isOn(p) && !p.broken; sw.disabled = !!p.broken;
      sw.addEventListener("change", () => { enabled[p.id] = sw.checked; store.set("enabled", enabled); });
      const title = h("h3", {}, p.name, h("span", { class: "tag", text: p.custom ? "seu" : "padrão" }));
      const head = h("div", { class: "row" }, title, h("label", { class: "sw" }, sw, "Ativo"));
      const card = h("div", { class: "card" }, head);
      if (p.broken) card.append(h("p", { class: "msgline err", text: "Erro no código: " + p.broken }));
      else card.append(h("p", { text: p.description || "Sem descrição." }));
      if (p.examples && p.examples.length) card.append(h("div", { class: "ex" }, p.examples.map((x) => h("button", { class: "sug", type: "button", text: x, onclick: () => { show("chat"); send(x); } }))));
      if (p.custom) card.append(h("div", { class: "buttons", style: "margin-top:10px" }, h("button", { class: "btn ghost small danger", type: "button", text: "Remover", onclick: () => {
        customs = customs.filter((c) => c.id !== p.id); store.set("customs", customs); customCache = customPlugins(); renderPlugins();
      } })));
      box.append(card);
    }
  }
  $("#code").value = TEMPLATE;
  $("#tplPlugin").addEventListener("click", () => { $("#code").value = TEMPLATE; });
  $("#addPlugin").addEventListener("click", () => {
    const msg = $("#editorMsg");
    try {
      const p = compile($("#code").value);
      customs.push({ id: "c" + Date.now().toString(36), code: $("#code").value });
      store.set("customs", customs); customCache = customPlugins(); renderPlugins();
      msg.className = "msgline ok"; msg.textContent = 'Plugin "' + p.name + '" adicionado e ativo.';
    } catch (e) { msg.className = "msgline err"; msg.textContent = "Erro: " + e.message; }
  });

  /* ---------- interface: ajustes ---------- */
  function bindSettings() {
    $("#setName").value = settings.name; $("#setPersona").value = settings.persona;
    $("#setLanguage").value = settings.language || "auto";
    $("#setVoiceRegion").value = settings.voiceRegion || "pt-BR";
    $("#setSpeak").checked = settings.speak; $("#setHands").checked = settings.handsfree;
    $("#setRate").value = settings.rate; $("#rateOut").textContent = Number(settings.rate).toFixed(1);
    const save = () => store.set("settings", settings);
    if ($("#setProvider")) { $("#setProvider").value = settings.provider || "claude"; window.DG_PROVIDER = settings.provider || "claude"; $("#setProvider").addEventListener("change", (e) => { settings.provider = e.target.value; window.DG_PROVIDER = settings.provider; save(); }); }
    $("#setName").addEventListener("input", (e) => { settings.name = e.target.value.trim(); save(); });
    $("#setPersona").addEventListener("input", (e) => { settings.persona = e.target.value || DEFAULT_PERSONA; save(); });
    $("#setSpeak").addEventListener("change", (e) => { settings.speak = e.target.checked; save(); if (!settings.speak) try { speechSynthesis.cancel(); } catch (x) {} });
    $("#setHands").addEventListener("change", (e) => { settings.handsfree = e.target.checked; save(); });
    $("#setWake").checked = !!settings.wake;
    $("#setWake").addEventListener("change", (e) => { settings.wake = e.target.checked; save(); wakeFails = 0; if (settings.wake) armWake(300); else { clearTimeout(wakeTimer); if (wakeMode && dict) dict.stop().catch(() => {}); wakeMode = false; } });
    $("#setLanguage").addEventListener("change", (e) => { settings.language = e.target.value; settings.voice = ""; save(); loadVoices(); if (dict && dict.setLanguage) dict.setLanguage(settings.language === "auto" ? "pt-BR" : settings.language); });
    $("#setVoiceRegion").addEventListener("change", (e) => { settings.voiceRegion = e.target.value; settings.voice = ""; save(); loadVoices(); });
    $("#setVoice").addEventListener("change", (e) => { settings.voice = e.target.value; save(); });
    $("#setRate").addEventListener("input", (e) => { settings.rate = Number(e.target.value); $("#rateOut").textContent = settings.rate.toFixed(1); save(); });
    $("#testVoice").addEventListener("click", () => speak("Olá" + (settings.name ? ", " + settings.name : "") + ". Sou a DG IA, e minha voz está funcionando.", true));
    $("#clearHist").addEventListener("click", () => { history = []; persist(); logEl.textContent = ""; greet(); updateSuggestions(); $("#dataMsg").className = "msgline ok"; $("#dataMsg").textContent = "Conversa limpa."; });
    let armed = false;
    $("#resetAll").addEventListener("click", (e) => {
      if (!armed) { armed = true; e.target.textContent = "Toque de novo para confirmar"; setTimeout(() => { armed = false; e.target.textContent = "Apagar tudo"; }, 4000); return; }
      ["settings", "history", "enabled", "customs", "notes", "prompts"].forEach((k) => store.del(k));
      $("#dataMsg").className = "msgline ok"; $("#dataMsg").textContent = "Tudo apagado. Recarregue a página para começar do zero."; armed = false; e.target.textContent = "Apagar tudo";
    });
  }

  const PROMPT_PRESETS = {
    general: { name: "Assistente geral", text: "Responda com clareza, precisão e educação. Diferencie fatos confirmados de dúvidas e explique quando não puder confirmar algo." },
    study: { name: "Tutor de estudos", text: "Atue como tutor escolar. Explique passo a passo, use linguagem adequada ao ensino médio, dê exemplos simples e confira os cálculos. Não faça afirmações sem base." },
    "script-youtube": { name: "Roteiro para YouTube", text: "Atue como roteirista de YouTube. Crie abertura forte, introdução, desenvolvimento por cenas, narração natural, sugestões visuais, textos na tela, transições e encerramento. Ajuste a duração ao pedido." },
    "script-short": { name: "Roteiro curto", text: "Crie roteiro vertical para Shorts, Reels ou TikTok com gancho inicial, cenas rápidas, falas naturais, legendas curtas, ritmo e chamada final. Não prometa viralização." },
    coding: { name: "Programação", text: "Atue como engenheiro de software. Inspecione o contexto, explique alterações, preserve funcionalidades, valide entradas, trate erros e proponha testes. Nunca declare testes que não foram executados." },
    writing: { name: "Escrita e revisão", text: "Ajude a escrever e revisar textos mantendo a intenção do autor. Corrija gramática, clareza e organização sem inventar dados ou fontes." }
  };
  function renderPrompts() {
    const box = $("#promptList"); box.textContent = "";
    for (const p of prompts) {
      const card = h("div", { class: "card" });
      card.append(h("h3", { text: p.name }), h("p", { text: p.text }));
      card.append(h("div", { class: "buttons" },
        h("button", { class: "btn ghost small", type: "button", text: "Editar", onclick: () => { $("#promptName").value=p.name; $("#promptText").value=p.text; } }),
        h("button", { class: "btn ghost small", type: "button", text: "Aplicar", onclick: () => applyPromptText(p.text) }),
        h("button", { class: "btn ghost small danger", type: "button", text: "Excluir", onclick: () => { prompts=prompts.filter(x=>x.id!==p.id); store.set("prompts",prompts); renderPrompts(); } })
      ));
      box.append(card);
    }
    if (!prompts.length) box.append(h("div", { class: "card" }, h("p", { text: "Nenhum prompt personalizado salvo ainda." })));
  }
  function applyPromptText(value) {
    settings.activePrompt = String(value || "").trim(); store.set("settings", settings);
    $("#promptMsg").className = "msgline ok";
    $("#promptMsg").textContent = settings.activePrompt ? "Prompt aplicado à DG IA neste aparelho." : "Prompt ativo removido.";
  }
  function bindPrompts() {
    $("#loadPromptPreset").addEventListener("click", () => {
      const p=PROMPT_PRESETS[$("#promptPreset").value]; if (!p) return;
      $("#promptName").value=p.name; $("#promptText").value=p.text;
    });
    $("#savePrompt").addEventListener("click", () => {
      const name=$("#promptName").value.trim(), text=$("#promptText").value.trim();
      if (!name || !text) { $("#promptMsg").className="msgline err"; $("#promptMsg").textContent="Informe o nome e as instruções do prompt."; return; }
      const existing=prompts.findIndex(p=>p.name.toLowerCase()===name.toLowerCase());
      const item={id:existing>=0?prompts[existing].id:"prompt-"+Date.now().toString(36),name,text};
      if(existing>=0) prompts[existing]=item; else prompts.push(item);
      store.set("prompts",prompts); renderPrompts();
      $("#promptMsg").className="msgline ok"; $("#promptMsg").textContent="Prompt salvo neste aparelho.";
    });
    $("#applyPrompt").addEventListener("click", () => applyPromptText($("#promptText").value));
    $("#sendPrompt").addEventListener("click", () => {
      const text=$("#promptText").value.trim();
      if(!text) { $("#promptMsg").className="msgline err"; $("#promptMsg").textContent="Escreva ou carregue um prompt primeiro."; return; }
      show("chat"); send("Use estas instruções na próxima tarefa: " + text);
    });
  }

  /* ---------- abas ---------- */
  const tabs = ["chat", "plugins", "prompts", "settings"];
  function show(name) {
    for (const t of tabs) {
      $("#panel-" + t).hidden = t !== name;
      $("#tab-" + t).setAttribute("aria-selected", String(t === name));
    }
  }
  for (const t of tabs) $("#tab-" + t).addEventListener("click", () => show(t));

  /* ---------- início ---------- */
  function greet() {
    push("assistant", "Olá" + (settings.name ? ", " + settings.name : "") + ". Sou a DG IA. Posso conversar e executar comandos compatíveis no seu dispositivo. Toque no círculo para falar ou digite um comando.");
  }
  const SUG = ["Que horas são?", "Quanto é 15 vezes 8?", "Timer de 1 minuto", "Criar imagem de uma cidade futurista", "Anota comprar café", "Abrir Spotify", "Tocar música de Ana Castela no Spotify"];
  $("#suggestions").append(...SUG.map((s) => h("button", { class: "sug", type: "button", text: s, onclick: () => send(s) })));

  bindSettings(); renderPlugins(); bindPrompts(); renderPrompts(); setStatus("idle");
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", loadVoices); setTimeout(loadVoices, 500); setTimeout(loadVoices, 1500); }
  if (history.length) history.forEach(renderMsg); else greet();
  updateSuggestions();
  window.scrollTo(0, 0);
  initCaps();
})();

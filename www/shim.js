/* Ponte entre o DG e os recursos do aparelho (fora do claude.ai).
   Define window.claude.use("sample") para a IA e window.claude.use("dictation") para a voz. */
(function () {
  "use strict";

  /* Compatibilidade para plugins personalizados que usam cap.registerPlugin().
     No Capacitor 6, registerPlugin é exportado pelo pacote @capacitor/core;
     o objeto global window.Capacitor expõe os plugins nativos em Plugins.
     Esta ponte preserva os dois formatos sem substituir uma implementação real. */
  (function installCapacitorPluginCompat() {
    var nativeRuntime = window.Capacitor || window.cap || {};
    function resolvePlugin(name) {
      var registry = nativeRuntime && nativeRuntime.Plugins;
      if (!registry && window.Capacitor) registry = window.Capacitor.Plugins;
      if (!registry && window.cap) registry = window.cap.Plugins;
      return registry && registry[name] || null;
    }
    function registerPlugin(pluginName) {
      var name = String(pluginName || "").trim();
      if (!name) throw new Error("Informe o nome do plugin Capacitor.");
      return new Proxy({}, {
        get: function (_target, method) {
          if (method === "then") return undefined;
          if (method === "__esModule") return false;
          var plugin = resolvePlugin(name);
          if (plugin && typeof plugin[method] === "function") return plugin[method].bind(plugin);
          if (plugin && typeof method !== "string") return plugin[method];
          if (typeof method !== "string") return undefined;
          return function (options) {
            var current = resolvePlugin(name);
            if (current && typeof current[method] === "function") return current[method].call(current, options);
            var nativeRegister = nativeRuntime && nativeRuntime.registerPlugin;
            if (typeof nativeRegister === "function") {
              try {
                var registered = nativeRegister.call(nativeRuntime, name);
                if (registered && typeof registered[method] === "function") return registered[method](options);
              } catch (error) { return Promise.reject(error); }
            }
            return Promise.reject(new Error("Plugin Capacitor \"" + name + "\" ou método \"" + String(method) + "\" indisponível nesta plataforma."));
          };
        }
      });
    }
    var compatibleRuntime = nativeRuntime;
    if (typeof nativeRuntime.registerPlugin !== "function") {
      compatibleRuntime = new Proxy(nativeRuntime, {
        get: function (target, property) {
          if (property === "registerPlugin") return registerPlugin;
          return Reflect.get(target, property, target);
        }
      });
    }
    try { window.Capacitor = compatibleRuntime; } catch (e) {}
    try { window.cap = compatibleRuntime; } catch (e) {}
    try { window.registerPlugin = registerPlugin; } catch (e) {}
  })();
  function endpoint() { var c = window.DG_CONFIG || {}; return String(c.aiEndpoint || "").trim(); }

  /* ---------- IA: serviço próprio do projeto (sem chave de API no app) ---------- */
  async function sample(input, opts) {
    opts = opts || {};
    var url = endpoint();
    if (!/^https:\/\//i.test(url)) throw { code: "not_configured", message: "O serviço de IA do DG ainda não foi configurado." };
    var messages = typeof input === "string" ? [{ role: "user", content: input }] : input;
    var cfg = window.DG_CONFIG || {};
    var chosen = (window.DG_PROVIDER || "claude");
    var body = { messages: messages, provider: chosen };
    var status, data;
    if (window.dgNative && window.dgNative.ai) {
      var r = await window.dgNative.ai(url, body);
      status = r.status; data = r.data;
      if (!status) throw { code: "network", message: r.error || "Sem conexão." };
    } else {
      var res;
      try {
        res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      } catch (e) { throw { code: "network", message: "Sem conexão com a internet." }; }
      status = res.status;
      try { data = await res.json(); } catch (e) { data = null; }
    }
    if (status === 429) throw { code: "rate_limited", message: "Muitas perguntas seguidas." };
    if (status < 200 || status >= 300) throw { code: "api_error", message: (data && data.error) || ("Erro " + status) };
    var text = String((data && data.text) || "");
    if (opts.onText) opts.onText({ text: text, delta: text });
    return { text: text, truncated: !!(data && data.truncated) };
  }

  /* ---------- Voz de entrada ---------- */
  function emitter() {
    var h = { partial: [], final: [], state: [] };
    return {
      onPartial: function (f) { h.partial.push(f); },
      onFinal: function (f) { h.final.push(f); },
      onState: function (f) { h.state.push(f); },
      emit: function (k, v) { h[k].forEach(function (f) { try { f(v); } catch (e) {} }); }
    };
  }

  /* Normaliza tags de idioma BCP 47 para os dois idiomas de reconhecimento já suportados.
     Idiomas não suportados mantêm fallback explícito para pt-BR. */
  function resolveRecognitionLanguage(lang) {
    var value = String(lang || "").trim().replace(/_/g, "-").toLowerCase();
    if (value === "en" || value.indexOf("en-") === 0) return "en-US";
    if (value === "pt" || value.indexOf("pt-") === 0) return "pt-BR";
    return "pt-BR";
  }

  function nativeDictation(SR) {
    var ev = emitter(), last = "", isOn = false, timer = null, recognitionLanguage = "pt-BR";
    function setTimer(ms) { if (timer) clearTimeout(timer); timer = setTimeout(function () { try { SR.stop(); } catch (e) {} finishNative(); }, ms); }
    function finishNative() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (!isOn) return;
      isOn = false;
      if (last) { var t = last; last = ""; ev.emit("final", { text: t }); }
      ev.emit("state", { state: "idle", reason: "stopped" });
    }
    SR.addListener("partialResults", function (d) {
      last = (d && d.matches && d.matches[0]) || "";
      if (last) ev.emit("partial", { text: last });
    });
    SR.addListener("listeningState", function (d) {
      if (d && d.status === "started") { if (isOn) setTimer(20000); return; }
      /* "stopped": os resultados finais chegam logo depois, então espera um instante */
      setTimeout(finishNative, 150);
    });
    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
      setLanguage: function (lang) { recognitionLanguage = resolveRecognitionLanguage(lang); },
      start: async function () {
        var a = await SR.available();
        if (!a || !a.available) throw { code: "unavailable", message: "Reconhecimento de voz indisponível neste aparelho." };
        var p = null;
        try { p = await SR.checkPermissions(); } catch (e) {}
        if (!p || p.speechRecognition !== "granted") {
          try { p = await SR.requestPermissions(); } catch (e) { p = null; }
          if (!p || p.speechRecognition !== "granted") throw { code: "not_granted", message: "Microfone negado." };
        }
        last = "";
        await SR.start({ language: recognitionLanguage, maxResults: 1, prompt: "Fale agora", partialResults: true, popup: false });
        isOn = true;
        ev.emit("state", { state: "listening" });
        setTimer(12000);
      },
      stop: async function () { try { await SR.stop(); } catch (e) {} setTimeout(finishNative, 150); }
    };
  }

  function webDictation(W) {
    var ev = emitter(), rec = null, finalText = "", recognitionLanguage = "pt-BR";
    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
      setLanguage: function (lang) { recognitionLanguage = resolveRecognitionLanguage(lang); },
      start: function () {
        return new Promise(function (resolve, reject) {
          try {
            rec = new W(); rec.lang = recognitionLanguage; rec.interimResults = true; rec.continuous = false;
            finalText = "";
            rec.onstart = function () { ev.emit("state", { state: "listening" }); resolve(); };
            rec.onresult = function (e) {
              var part = "";
              for (var i = e.resultIndex; i < e.results.length; i++) {
                var r = e.results[i];
                if (r.isFinal) finalText += r[0].transcript; else part += r[0].transcript;
              }
              if (part) ev.emit("partial", { text: part });
            };
            rec.onerror = function (e) {
              if (e.error === "not-allowed" || e.error === "service-not-allowed") reject({ code: "not_granted", message: "Microfone negado." });
              else reject({ code: e.error || "error", message: "Erro no reconhecimento de voz." });
            };
            rec.onend = function () {
              if (finalText.trim()) ev.emit("final", { text: finalText.trim() });
              ev.emit("state", { state: "idle", reason: "stopped" });
            };
            rec.start();
          } catch (e) { reject({ code: "error", message: String(e && e.message || e) }); }
        });
      },
      stop: async function () { try { rec && rec.stop(); } catch (e) {} }
    };
  }


  /* Windows (Electron): o ditado do Chrome não existe, então o DG grava o áudio
     e transcreve no próprio computador com o modelo Whisper (transformers.js).
     Na primeira vez ele baixa o modelo (40 a 75 MB). Depois fica salvo no app. */
  function whisperDictation() {
    var ev = emitter(), rec = null, stream = null, actx = null, timer = null;
    var recording = false, spoken = false, chunks = [], asr = null, loading = null, recognitionLanguage = "pt-BR";

    async function getAsr(quiet) {
      if (asr) return asr;
      if (!loading) {
        loading = (async function () {
          var mod = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
          mod.env.allowLocalModels = false;
          var pouca = /Android/i.test(navigator.userAgent) || (navigator.deviceMemory && navigator.deviceMemory <= 4); // computador com pouca memória usa o modelo menor
          asr = await mod.pipeline("automatic-speech-recognition", pouca ? "Xenova/whisper-tiny" : "Xenova/whisper-base", { device: "wasm" });
          return asr;
        })();
      }
      if (!quiet) ev.emit("partial", { text: "Preparando o modelo de voz (só na primeira vez, precisa de internet)…" });
      try { return await loading; } catch (e) { loading = null; throw e; }
    }

    function releaseAudio() {
      if (timer) { clearInterval(timer); timer = null; }
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      try { if (actx) actx.close(); } catch (e) {}
      stream = null; actx = null;
    }
    function stopRec() {
      if (timer) { clearInterval(timer); timer = null; }
      try { if (rec && rec.state !== "inactive") rec.stop(); } catch (e) {}
    }

    async function finish() {
      releaseAudio();
      recording = false;
      var text = "", failed = false, errMsg = "";
      if (spoken && chunks.length) {
        ev.emit("partial", { text: "Transcrevendo…" });
        try {
          var a = await getAsr(false);
          var buf = await new Blob(chunks).arrayBuffer();
          var AudioCtor = window.AudioContext || window.webkitAudioContext; if (!AudioCtor) throw new Error("AudioContext indisponível para transcrever o áudio."); var dc = new AudioCtor({ sampleRate: 16000 });
          var dec = await dc.decodeAudioData(buf);
          var audio = dec.getChannelData(0);
          try { dc.close(); } catch (e) {}
          var out = await a(audio, { language: recognitionLanguage === "en-US" ? "english" : "portuguese", task: "transcribe", chunk_length_s: 30 });
          text = ((out && out.text) || "").trim();
        } catch (e) { failed = true; errMsg = String((e && e.message) || e); }
      }
      chunks = [];
      ev.emit("partial", { text: "" });
      if (text) ev.emit("final", { text: text });
      ev.emit("state", { state: "idle", reason: failed ? "error" : "stopped", message: errMsg });
    }

    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
      setLanguage: function (lang) { recognitionLanguage = resolveRecognitionLanguage(lang); },
      start: async function () {
        if (recording) return;
        if (!navigator.mediaDevices || !window.MediaRecorder) throw { code: "unavailable", message: "Gravação de áudio indisponível." };
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        catch (e) {
          var name = e && e.name;
          if (name === "NotFoundError" || name === "DevicesNotFoundError") throw { code: "no_microphone", message: "Nenhum microfone foi encontrado." };
          if (name === "NotReadableError" || name === "AbortError") throw { code: "microphone_busy", message: "O microfone está ocupado ou não pôde ser acessado." };
          if (name === "SecurityError") throw { code: "insecure_context", message: "O acesso ao microfone exige HTTPS ou uma origem local segura." };
          throw { code: "not_granted", message: "Permissão de microfone negada." };
        }
        try {
          var AudioCtor = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtor) throw new Error("Análise de áudio indisponível neste aparelho.");
          getAsr(true).catch(function () {});
          recording = true; spoken = false; chunks = [];
          rec = new MediaRecorder(stream);
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = finish;
          actx = new AudioCtor();
          var an = actx.createAnalyser(); an.fftSize = 1024;
          actx.createMediaStreamSource(stream).connect(an);
          rec.start();
        } catch (e) {
          releaseAudio(); recording = false; chunks = [];
          throw { code: "capture_setup", message: String(e && e.message || e) };
        }
        var buf = new Uint8Array(an.fftSize), t0 = Date.now(), lastVoice = t0;
        timer = setInterval(function () {
          an.getByteTimeDomainData(buf);
          var sum = 0;
          for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
          var now = Date.now();
          if (Math.sqrt(sum / buf.length) > 0.012) { spoken = true; lastVoice = now; }
          if ((spoken && now - lastVoice > 900) || (!spoken && now - t0 > 4000) || now - t0 > 30000) stopRec();
        }, 100);
        ev.emit("state", { state: "listening" });
      },
      stop: async function () { if (recording) stopRec(); }
    };
  }

  /* Se o reconhecimento nativo do aparelho falhar, usa o plano B: gravar o áudio e transcrever com o Whisper. */
  function withFallback(primary, makeFallback) {
    var ev = emitter(), fb = null, active = primary, got = false, empty = 0, requestedLanguage = null;
    function wire(d, isPrimary) {
      d.onPartial(function (v) { ev.emit("partial", v); });
      d.onFinal(function (v) { if (isPrimary) { got = true; empty = 0; } ev.emit("final", v); });
      d.onState(function (v) {
        if (isPrimary && v && v.state === "idle" && active === primary) {
          if (!got) empty++;
          if (empty >= 2) { ensureFallback(); ev.emit("partial", { text: "" }); }
        }
        ev.emit("state", v);
      });
    }
    function ensureFallback() {
      if (!fb) {
        fb = makeFallback();
        if (requestedLanguage && fb.setLanguage) fb.setLanguage(requestedLanguage);
        wire(fb, false);
      }
      active = fb;
    }
    wire(primary, true);
    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
      setLanguage: function (lang) {
        requestedLanguage = lang;
        if (primary && primary.setLanguage) primary.setLanguage(lang);
        if (fb && fb.setLanguage) fb.setLanguage(lang);
      },
      start: async function () {
        got = false;
        try { await active.start(); }
        catch (e) {
          if (active !== primary) throw e;
          ensureFallback();
          await active.start();
        }
      },
      stop: function () { return active.stop(); }
    };
  }

  function makeDictation() {
    var cap = window.Capacitor;
    if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
      var primary = null;
      try { var speechPlugin = cap.Plugins && cap.Plugins.SpeechRecognition; primary = speechPlugin ? nativeDictation(speechPlugin) : null; } catch (e) { primary = null; }
      return primary ? withFallback(primary, whisperDictation) : whisperDictation();
    }
    if (/Electron/i.test(navigator.userAgent)) return whisperDictation();
    var W = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (W) return withFallback(webDictation(W), whisperDictation);
    /* Último recurso: gravar o áudio e transcrever com o Whisper (funciona em qualquer navegador moderno) */
    if (navigator.mediaDevices && window.MediaRecorder) return whisperDictation();
    return null;
  }

  var dictInstance;
  window.claude = {
    use: async function (name) {
      if (name === "sample") return sample;
      if (name === "dictation") { if (dictInstance === undefined) dictInstance = makeDictation(); return dictInstance; }
      return null;
    }
  };

  /* Remove qualquer chave de API guardada por versões antigas e mostra o estado do serviço de IA. */
  function wireAll() {
    try { localStorage.removeItem("dg:apikey"); } catch (e) {}
    var st = document.getElementById("aiStatus");
    if (st) st.textContent = endpoint() ? "Serviço de IA: ligado." : "Serviço de IA: ainda não configurado. Os plugins e os comandos locais funcionam normalmente.";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireAll);
  else wireAll();
})();

/* Ponte entre o DG e os recursos do aparelho (fora do claude.ai).
   Define window.claude.use("sample") para a IA e window.claude.use("dictation") para a voz. */
(function () {
  "use strict";
  var MODEL = "claude-sonnet-5-5";
  var KEY_NAME = "dg:apikey";

  function getKey() { try { return localStorage.getItem(KEY_NAME) || ""; } catch (e) { return ""; } }
  function setKey(v) { try { localStorage.setItem(KEY_NAME, v); } catch (e) {} }

  /* ---------- IA: API da Anthropic com a chave do próprio usuário ---------- */
  async function sample(input, opts) {
    opts = opts || {};
    var key = getKey();
    if (!key) throw { code: "not_granted", message: "Cole sua chave da API em Ajustes." };
    var messages = typeof input === "string" ? [{ role: "user", content: input }] : input;
    var body = { model: MODEL, max_tokens: 4096, messages: messages };
    var status, data;
    if (window.dgNative) {
      var r = await window.dgNative.anthropic(key, body);
      status = r.status; data = r.data;
      if (!status) throw { code: "network", message: r.error || "Sem conexão." };
    } else {
      var res;
      try {
        res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true"
          },
          body: JSON.stringify(body)
        });
      } catch (e) { throw { code: "network", message: "Sem conexão com a internet." }; }
      status = res.status;
      try { data = await res.json(); } catch (e) { data = null; }
    }
    if (status === 429) throw { code: "rate_limited", message: "Limite de uso atingido." };
    if (status === 401 || status === 403) throw { code: "not_granted", message: "Chave da API inválida." };
    if (status < 200 || status >= 300) throw { code: "api_error", message: (data && data.error && data.error.message) || ("Erro " + status) };
    var text = ((data && data.content) || []).filter(function (b) { return b.type === "text"; }).map(function (b) { return b.text; }).join("");
    if (opts.onText) opts.onText({ text: text, delta: text });
    return { text: text, truncated: !!(data && data.stop_reason === "max_tokens") };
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

  function nativeDictation(SR) {
    var ev = emitter(), last = "", isOn = false, timer = null;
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
      setTimeout(finishNative, 500);
    });
    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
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
        await SR.start({ language: "pt-BR", maxResults: 1, prompt: "Fale agora", partialResults: true, popup: false });
        isOn = true;
        ev.emit("state", { state: "listening" });
        setTimer(12000);
      },
      stop: async function () { try { await SR.stop(); } catch (e) {} setTimeout(finishNative, 700); }
    };
  }

  function webDictation(W) {
    var ev = emitter(), rec = null, finalText = "";
    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
      start: function () {
        return new Promise(function (resolve, reject) {
          try {
            rec = new W(); rec.lang = "pt-BR"; rec.interimResults = true; rec.continuous = false;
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
    var recording = false, spoken = false, chunks = [], asr = null, loading = null;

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
          var dc = new AudioContext({ sampleRate: 16000 });
          var dec = await dc.decodeAudioData(buf);
          var audio = dec.getChannelData(0);
          try { dc.close(); } catch (e) {}
          var out = await a(audio, { language: "portuguese", task: "transcribe", chunk_length_s: 30 });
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
      start: async function () {
        if (recording) return;
        if (!navigator.mediaDevices || !window.MediaRecorder) throw { code: "unavailable", message: "Gravação de áudio indisponível." };
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        catch (e) { throw { code: "not_granted", message: "Microfone negado." }; }
        getAsr(true).catch(function () {});
        recording = true; spoken = false; chunks = [];
        rec = new MediaRecorder(stream);
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = finish;
        rec.start();
        actx = new AudioContext();
        var an = actx.createAnalyser(); an.fftSize = 1024;
        actx.createMediaStreamSource(stream).connect(an);
        var buf = new Uint8Array(an.fftSize), t0 = Date.now(), lastVoice = t0;
        timer = setInterval(function () {
          an.getByteTimeDomainData(buf);
          var sum = 0;
          for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
          var now = Date.now();
          if (Math.sqrt(sum / buf.length) > 0.03) { spoken = true; lastVoice = now; }
          if ((spoken && now - lastVoice > 1400) || (!spoken && now - t0 > 7000) || now - t0 > 20000) stopRec();
        }, 100);
        ev.emit("state", { state: "listening" });
      },
      stop: async function () { if (recording) stopRec(); }
    };
  }

  /* Se o reconhecimento nativo do aparelho falhar, usa o plano B: gravar o áudio e transcrever com o Whisper. */
  function withFallback(primary, makeFallback) {
    var ev = emitter(), fb = null, active = primary, got = false, empty = 0;
    function wire(d, isPrimary) {
      d.onPartial(function (v) { ev.emit("partial", v); });
      d.onFinal(function (v) { if (isPrimary) { got = true; empty = 0; } ev.emit("final", v); });
      d.onState(function (v) {
        if (isPrimary && v && v.state === "idle" && active === primary) {
          if (!got) empty++;
          if (empty >= 2) { fb = fb || makeFallback(); wire(fb, false); active = fb; ev.emit("partial", { text: "" }); }
        }
        ev.emit("state", v);
      });
    }
    wire(primary, true);
    return {
      onPartial: ev.onPartial, onFinal: ev.onFinal, onState: ev.onState,
      start: async function () {
        got = false;
        try { await active.start(); }
        catch (e) {
          if (e && e.code === "not_granted") throw e;
          if (active !== primary) throw e;
          fb = fb || makeFallback(); wire(fb, false); active = fb;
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
      try { primary = nativeDictation(cap.registerPlugin("SpeechRecognition")); } catch (e) { primary = null; }
      return primary ? withFallback(primary, whisperDictation) : whisperDictation();
    }
    if (/Electron/i.test(navigator.userAgent)) return whisperDictation();
    var W = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (W) return webDictation(W);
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

  /* ---------- Campo da chave da API (aba Ajustes) ---------- */
  function wireKeyField() {
    var input = document.getElementById("setKey");
    var btn = document.getElementById("saveKey");
    var msg = document.getElementById("keyMsg");
    if (!input || !btn) return;
    input.value = getKey();
    function save() {
      var v = input.value.trim();
      setKey(v);
      msg.className = "msgline " + (v ? "ok" : "err");
      msg.textContent = v ? "Chave salva neste aparelho." : "Chave removida. A IA fica desligada.";
    }
    btn.addEventListener("click", save);
    /* Salva sozinho ao colar ou digitar, para não depender de tocar em “Salvar chave”. */
    input.addEventListener("input", save);
    input.addEventListener("change", save);
  }
  /* ---------- Padrão do aparelho: Windows abre ao ligar; Android vira assistente digital ---------- */
  function androidAssist() {
    var cap = window.Capacitor;
    if (!(cap && cap.isNativePlatform && cap.isNativePlatform())) return null;
    try { return cap.registerPlugin("DgAssist"); } catch (e) { return null; }
  }
  function wireDefault() {
    var btn = document.getElementById("setDefault");
    var msg = document.getElementById("defMsg");
    function say(t, ok) { if (msg) { msg.className = "msgline " + (ok ? "ok" : "err"); msg.textContent = t; } }
    var ASK = "Deixar o DG como assistente padrão deste celular?\n\nVou abrir as configurações do Android. Em “App assistente digital”, escolha DG.";
    function run() {
      if (window.dgNative && window.dgNative.setDefault) {
        window.dgNative.setDefault().then(function (on) { say(on ? "Pronto: o DG vai abrir sozinho quando o computador ligar." : "Ok. O DG não vai abrir sozinho.", true); });
        return;
      }
      var a = androidAssist();
      if (a) {
        a.openSettings().then(function () { say("Escolha o DG em “App assistente digital”.", true); })
          .catch(function () { say("Abra Configurações > Apps > Apps padrão > App assistente digital e escolha DG.", false); });
        return;
      }
      say("Isto só funciona no app do Android ou do Windows.", false);
    }
    if (btn) btn.addEventListener("click", run);
    /* Primeira vez no Android: pergunta se quer deixar como padrão. (No Windows a pergunta vem do próprio programa.) */
    var a = androidAssist();
    if (a) {
      var asked = false;
      try { asked = !!localStorage.getItem("dg:askedDefault"); localStorage.setItem("dg:askedDefault", "1"); } catch (e) {}
      if (!asked) setTimeout(function () { if (confirm(ASK)) run(); }, 2500);
    }
  }
  function wireAll() { wireKeyField(); wireDefault(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireAll);
  else wireAll();
})();

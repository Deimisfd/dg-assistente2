/* Assistente padrão: Android (RoleManager) e Windows (o que o sistema realmente permite).
   Tudo aqui é opcional, pede confirmação e pode ser desfeito. */
(function () {
  "use strict";
  var KEY = "dg:padrao";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  var pref = load();
  var cap = window.Capacitor;
  var isAndroid = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  var win = window.dgNative && window.dgNative.getPrefs ? window.dgNative : null;
  var assist = null;
  if (isAndroid) { try { assist = cap.registerPlugin("DgAssist"); } catch (e) { assist = null; } }

  function say(t, ok) { var m = $("defMsg"); if (m) { m.className = "msgline " + (ok ? "ok" : "err"); m.textContent = t; } }

  /* Pergunta própria do DG, com duas opções. */
  function ask(title, text, yes, no) {
    return new Promise(function (resolve) {
      var ov = document.createElement("div");
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.72)";
      var box = document.createElement("div");
      box.className = "card";
      box.style.cssText = "max-width:420px;width:100%;background:#0f1822;border:1px solid #1f3a4a;border-radius:16px;padding:20px";
      var h = document.createElement("h3"); h.textContent = title; h.style.margin = "0 0 10px";
      var p = document.createElement("p"); p.textContent = text; p.style.cssText = "margin:0 0 16px;line-height:1.45";
      var row = document.createElement("div"); row.className = "buttons"; row.style.cssText = "display:flex;gap:10px;flex-wrap:wrap";
      function done(v) { try { document.body.removeChild(ov); } catch (e) {} resolve(v); }
      var b1 = document.createElement("button"); b1.type = "button"; b1.className = "btn"; b1.textContent = yes; b1.onclick = function () { done(true); };
      var b2 = document.createElement("button"); b2.type = "button"; b2.className = "btn ghost"; b2.textContent = no; b2.onclick = function () { done(false); };
      row.appendChild(b1); row.appendChild(b2); box.appendChild(h); box.appendChild(p); box.appendChild(row); ov.appendChild(box);
      document.body.appendChild(ov);
      try { b1.focus(); } catch (e) {}
    });
  }

  function refresh() {
    var st = $("defStatus"), always = $("defAlways"), note = $("winNote"), setb = $("defSet"), clr = $("defClear");
    if (always) always.checked = !!pref.always;
    if (win) {
      if (note) note.hidden = false;
      win.getPrefs().then(function (p) {
        if (st) st.textContent = p.autostart ? "O DG abre sozinho quando o Windows liga. Atalho: Ctrl + Alt + D." : "O DG não abre sozinho com o Windows. Atalho: Ctrl + Alt + D.";
        if (setb) setb.textContent = "Configurar o DG como assistente principal";
      }).catch(function () {});
    } else if (assist) {
      assist.status().then(function (s) {
        if (!st) return;
        if (s.held) st.textContent = "O DG é o assistente padrão deste celular.";
        else if (s.roleAvailable) st.textContent = "O DG ainda não é o assistente padrão deste celular. Você escolhe, e o Android pede a sua confirmação.";
        else st.textContent = "Este Android não oferece a troca direta. O DG abre as configurações para você escolher o assistente.";
      }).catch(function () { if (st) st.textContent = "Não consegui ler o estado do assistente."; });
    } else {
      if (st) st.textContent = "Esta opção existe só nos apps do Android e do Windows.";
      if (setb) setb.disabled = true;
      if (clr) clr.disabled = true;
    }
  }

  async function setAndroid() {
    try {
      var r = await assist.requestRole();
      if (r && r.granted) { pref.choice = "yes"; save(pref); say("Pronto: o DG agora é o assistente padrão do celular.", true); }
      else if (r && r.settings) { say("Abri as configurações do Android. Escolha o DG em “App assistente digital”.", true); }
      else { say("A troca não foi confirmada. Nada foi alterado no seu celular.", false); }
    } catch (e) { say((e && e.message) || "Não consegui abrir a tela do Android.", false); }
    refresh();
  }
  async function setWindows() {
    try { var on = await win.setDefault(); pref.choice = on ? "yes" : "no"; save(pref); say(on ? "Pronto: o DG vai abrir sozinho quando o computador ligar." : "Ok. Nada foi alterado.", true); }
    catch (e) { say("Não consegui configurar agora.", false); }
    refresh();
  }
  function doSet() { if (win) setWindows(); else if (assist) setAndroid(); }

  async function doClear() {
    pref = { answered: true, choice: "no", always: false }; save(pref);
    if (win) { try { await win.resetPrefs(); } catch (e) {} say("Escolha removida. O DG não abre mais sozinho com o Windows.", true); }
    else if (assist) {
      say("Escolha removida do DG. Para devolver o assistente anterior, escolha-o na tela que vou abrir.", true);
      try { await assist.openSettings(); } catch (e) {}
    }
    refresh();
  }

  async function firstRun() {
    if (pref.answered) return;
    if (assist) {
      var yes = await ask("Deseja definir o DG Assistente como assistente padrão do seu celular?",
        "Se você escolher sim, o Android abre a tela oficial para você confirmar. Nada muda sem a sua confirmação e você pode desfazer quando quiser em Ajustes.",
        "Sim, definir como padrão", "Agora não");
      pref.answered = true; save(pref);
      if (yes) setAndroid(); else { pref.choice = "no"; save(pref); }
    }
    /* No Windows, a pergunta vem do próprio programa (janela do sistema). */
  }

  function summon() { if (pref.always && window.__dgStartMic) { try { window.__dgStartMic(); } catch (e) {} } }
  function checkAssistLaunch() {
    if (!assist) return;
    assist.consumeAssistLaunch().then(function (r) { if (r && r.assist) summon(); }).catch(function () {});
  }

  function init() {
    if ($("defSet")) $("defSet").addEventListener("click", doSet);
    if ($("defClear")) $("defClear").addEventListener("click", doClear);
    if ($("defAlways")) $("defAlways").addEventListener("change", function (e) { pref.always = !!e.target.checked; save(pref); say(pref.always ? "Ok: ao ser chamado, o DG já começa a ouvir." : "Ok: o DG só ouve quando você tocar no círculo.", true); });
    if (win && win.onSummon) win.onSummon(summon);
    refresh();
    setTimeout(firstRun, 2500);
    setTimeout(checkAssistLaunch, 1500);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { checkAssistLaunch(); refresh(); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

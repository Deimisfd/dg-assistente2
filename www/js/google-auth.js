/* Login Google obrigatório da DG IA. Sessão somente em memória; cada requisição ao Worker leva bearer assinado. */
(() => {
  "use strict";
  const gate = document.getElementById("googleAuthGate");
  const errorBox = document.getElementById("googleAuthError");
  const buttonBox = document.getElementById("googleSignInButton");
  if (!gate || !buttonBox) return;
  const endpoint = String((window.DG_CONFIG || {}).aiEndpoint || "").trim();
  let sessionToken = "";
  const originalFetch = window.fetch.bind(window);
  function isWorkerRequest(input) {
    const raw = typeof input === "string" ? input : input && input.url || "";
    try { return !!endpoint && new URL(raw, location.href).origin + new URL(raw, location.href).pathname === new URL(endpoint, location.href).origin + new URL(endpoint, location.href).pathname; }
    catch (_) { return false; }
  }
  window.fetch = (input, init = {}) => {
    if (!isWorkerRequest(input)) return originalFetch(input, init);
    const url = typeof input === "string" ? input : input.url;
    if (url.includes("/health") || url.includes("/auth/config")) return originalFetch(input, init);
    if (url.includes("/google-login")) return originalFetch(input, init);
    if (!sessionToken) return Promise.reject(new Error("Conecte sua conta Google para usar a DG IA."));
    const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
    headers.set("Authorization", "Bearer " + sessionToken);
    return originalFetch(input, { ...init, headers });
  };
  function showError(message) { if (errorBox) errorBox.textContent = message; }
  function showApp() { gate.hidden = true; document.documentElement.dataset.googleAuthenticated = "true"; }
  function showSecondFactor(data) {
    buttonBox.innerHTML = "";
    const box = document.createElement("div");
    box.style.cssText = "display:grid;gap:12px;text-align:left;margin-top:14px";
    const heading = document.createElement("strong");
    heading.textContent = data.setupRequired ? "Ative a verificação em duas etapas" : "Confirme sua identidade";
    const help = document.createElement("p");
    help.textContent = data.setupRequired
      ? "Adicione esta chave ao Google Authenticator, Microsoft Authenticator ou outro app TOTP. Depois informe o código de 6 dígitos."
      : "Abra seu aplicativo autenticador e informe o código atual de 6 dígitos.";
    box.append(heading, help);
    if (data.setupRequired) {
      const secretLabel = document.createElement("label");
      secretLabel.textContent = "Chave de configuração (guarde em local seguro)";
      const secret = document.createElement("code");
      secret.textContent = data.secret;
      secret.style.cssText = "display:block;overflow-wrap:anywhere;padding:10px;background:#111827;border-radius:8px";
      const link = document.createElement("a");
      link.href = data.otpauthUrl;
      link.textContent = "Abrir no aplicativo autenticador";
      link.style.color = "var(--accent)";
      box.append(secretLabel, secret, link);
    }
    const input = document.createElement("input");
    input.inputMode = "numeric"; input.autocomplete = "one-time-code"; input.maxLength = 6;
    input.placeholder = "Código de 6 dígitos";
    input.style.cssText = "width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:inherit;font-size:1.1rem;letter-spacing:.2em";
    const submit = document.createElement("button");
    submit.type = "button"; submit.textContent = "Confirmar e continuar";
    submit.className = "btn";
    submit.addEventListener("click", async () => {
      const code = input.value.replace(/\D/g, "");
      if (!/^\d{6}$/.test(code)) { showError("Informe o código de 6 dígitos."); return; }
      submit.disabled = true; showError("Verificando segundo fator…");
      try {
        const res = await originalFetch(endpoint, { method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({action:"verify-two-factor", challengeToken:data.setupToken || data.challengeToken, code}) });
        const result = await res.json();
        if (!res.ok || !result.token) throw new Error(result.error || "Não foi possível confirmar o segundo fator.");
        sessionToken = result.token;
        window.DG_GOOGLE_USER = result.user || { email: data.email || "" };
        showApp();
        document.dispatchEvent(new CustomEvent("dg-google-authenticated", {
          detail: { email: (result.user && result.user.email) || data.email || "" }
        }));
      } catch (e) { showError(e.message || "Falha na verificação."); submit.disabled = false; }
    });
    box.append(input, submit); buttonBox.append(box); input.focus();
  }
  async function login(credential) {
    const res = await originalFetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "google-login", credential }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Não foi possível iniciar a sessão.");
    if (data.setupRequired || data.twoFactorRequired) { showSecondFactor(data); showError("Conclua a verificação em duas etapas para continuar."); return; }
    throw new Error("O servidor não solicitou a verificação em duas etapas. Acesso bloqueado por segurança.");
  }
  async function start() {
    gate.hidden = false;
    if (!endpoint) { showError("Serviço de IA não configurado. O administrador precisa publicar DG_AI_ENDPOINT."); return; }
    try {
      const cfgRes = await originalFetch(endpoint.replace(/\/$/, "") + "/auth/config");
      const cfg = await cfgRes.json();
      if (!cfgRes.ok || !cfg.clientId) throw new Error(cfg.error || "OAuth Client ID não configurado no Worker.");
      await new Promise((resolve, reject) => {
        const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
        s.onload = resolve; s.onerror = () => reject(new Error("Não foi possível carregar o login Google.")); document.head.appendChild(s);
      });
      google.accounts.id.initialize({ client_id: cfg.clientId, callback: async (response) => {
        try { showError("Validando sua conta…"); await login(response.credential); }
        catch (e) { showError(e.message || "Falha no login Google."); }
      }});
      google.accounts.id.renderButton(buttonBox, { theme: "filled_blue", size: "large", shape: "pill", text: "continue_with", width: 280 });
      showError("Entre com sua conta Google para continuar.");
    } catch (e) { showError(e.message || "Configuração Google indisponível."); }
  }
  window.DG_AUTH = { isAuthenticated: () => !!sessionToken, getUser: () => window.DG_GOOGLE_USER || null, logout: () => { sessionToken = ""; window.DG_GOOGLE_USER = null; gate.hidden = false; showError("Sessão encerrada. Entre novamente com Google."); } };
  document.addEventListener("DOMContentLoaded", start);
  if (document.readyState !== "loading") start();
})();
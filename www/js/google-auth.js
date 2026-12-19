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
  async function login(credential) {
    const res = await originalFetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "google-login", credential }) });
    const data = await res.json();
    if (!res.ok || !data.token) throw new Error(data.error || "Não foi possível iniciar a sessão.");
    sessionToken = data.token;
    window.DG_GOOGLE_USER = data.user || null;
    showApp();
    document.dispatchEvent(new CustomEvent("dg-google-authenticated", { detail: data.user || {} }));
  }
  async function start() {
    gate.hidden = false;
    if (!endpoint) { showError("Serviço de IA não configurado. O administrador precisa publicar DG_AI_ENDPOINT."); return; }
    try {
      const cfgRes = await originalFetch(endpoint.replace(/\\/$/, "") + "/auth/config");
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
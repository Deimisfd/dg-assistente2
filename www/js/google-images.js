/* Google OAuth + Drive Picker e edição de imagens. Tokens ficam somente em memória. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const cfg = window.DG_CONFIG || {};
  const status = $("googleAccountStatus"), fileInput = $("imageEditFile");
  const preview = $("imageEditPreview"), resultBox = $("imageEditResult");
  const promptInput = $("imageEditPrompt"), editStatus = $("imageEditStatus");
  if (!status || !fileInput) return;
  let tokenClient = null, accessToken = "", pickerReady = false;
  function say(message) { status.textContent = message; }
  function setImage(data, mime, label) {
    preview.replaceChildren();
    const img = document.createElement("img");
    img.className = "generated-image"; img.alt = "Imagem selecionada para edição"; img.src = data;
    preview.append(img, document.createTextNode(label || "Imagem pronta para edição."));
    fileInput.dataset.image = data; fileInput.dataset.mime = mime;
  }
  function readFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return reject(new Error("Escolha PNG, JPEG ou WebP."));
      if (file.size > 5 * 1024 * 1024) return reject(new Error("A imagem deve ter até 5 MB."));
      const reader = new FileReader();
      reader.onload = () => resolve({ data: String(reader.result), mime: file.type });
      reader.onerror = () => reject(new Error("Não consegui ler o arquivo."));
      reader.readAsDataURL(file);
    });
  }
  fileInput.addEventListener("change", async () => {
    try { const x = await readFile(fileInput.files && fileInput.files[0]); setImage(x.data, x.mime, "Imagem local selecionada."); }
    catch (e) { editStatus.textContent = e.message; }
  });
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const old = document.querySelector('script[src="' + src + '"]');
      if (old) { if (old.dataset.loaded === "1") return resolve(); old.addEventListener("load", resolve, { once: true }); old.addEventListener("error", reject, { once: true }); return; }
      const script = document.createElement("script"); script.src = src; script.async = true;
      script.onload = () => { script.dataset.loaded = "1"; resolve(); }; script.onerror = reject; document.head.append(script);
    });
  }
  async function initGoogle() {
    if (!cfg.googleClientId || !cfg.googleApiKey || !cfg.googleAppId) throw new Error("Configure googleClientId, googleApiKey e googleAppId em www/config.js.");
    await loadScript("https://accounts.google.com/gsi/client");
    await loadScript("https://apis.google.com/js/api.js");
    if (!tokenClient) tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: cfg.googleClientId,
      scope: "openid email profile https://www.googleapis.com/auth/drive.file",
      callback: () => {}
    });
    await new Promise((resolve, reject) => gapi.load("picker", { callback: resolve, onerror: reject }));
    pickerReady = true;
  }
  function requestToken() {
    return new Promise((resolve, reject) => {
      tokenClient.callback = (response) => {
        if (response.error) return reject(new Error(response.error_description || response.error));
        accessToken = response.access_token || "";
        if (!accessToken) return reject(new Error("O Google não retornou autorização."));
        resolve(accessToken);
      };
      tokenClient.requestAccessToken({ prompt: accessToken ? "" : "consent" });
    });
  }
  async function connect() {
    try {
      say("Abrindo autorização do Google…");
      await initGoogle(); await requestToken();
      const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: "Bearer " + accessToken } });
      if (!response.ok) throw new Error("Não foi possível confirmar o perfil Google.");
      const user = await response.json();
      say("Conectado como " + (user.email || "conta Google") + ". Drive limitado aos arquivos escolhidos.");
    } catch (e) { say("Conexão não concluída: " + e.message); }
  }
  $("googleConnect")?.addEventListener("click", connect);
  $("googleDisconnect")?.addEventListener("click", () => {
    if (accessToken && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(accessToken, () => {});
    accessToken = ""; say("Conta Google desconectada.");
  });
  $("imageDrivePick")?.addEventListener("click", async () => {
    try {
      if (!accessToken) { await connect(); if (!accessToken) return; }
      if (!pickerReady) await initGoogle();
      const picker = new google.picker.PickerBuilder()
        .setDeveloperKey(cfg.googleApiKey).setAppId(cfg.googleAppId).setOAuthToken(accessToken)
        .addView(new google.picker.DocsView(google.picker.ViewId.DOCS).setMimeTypes("image/png,image/jpeg,image/webp"))
        .setCallback(async (data) => {
          if (data.action !== google.picker.Action.PICKED) return;
          const picked = data.docs && data.docs[0]; if (!picked || !picked.id) return;
          try {
            editStatus.textContent = "Baixando imagem escolhida do Drive…";
            const res = await fetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(picked.id) + "?alt=media", { headers: { Authorization: "Bearer " + accessToken } });
            if (!res.ok) throw new Error("O Google Drive não permitiu baixar esse arquivo.");
            const blob = await res.blob();
            const x = await readFile(new File([blob], picked.name || "imagem", { type: blob.type || picked.mimeType }));
            setImage(x.data, x.mime, "Imagem do Drive: " + (picked.name || "imagem"));
            editStatus.textContent = "Imagem pronta para edição.";
          } catch (e) { editStatus.textContent = e.message; }
        }).build();
      picker.setVisible(true);
    } catch (e) { editStatus.textContent = "Não foi possível abrir o Google Drive: " + e.message; }
  });
  $("runImageEdit")?.addEventListener("click", async () => {
    const endpoint = String(cfg.aiEndpoint || "").trim();
    const prompt = String(promptInput.value || "").trim();
    const selectedImage = fileInput.dataset.image || "";
    if (!endpoint) { editStatus.textContent = "Serviço remoto não configurado."; return; }
    if (!selectedImage) { editStatus.textContent = "Selecione ou anexe uma imagem primeiro."; return; }
    if (!prompt) { editStatus.textContent = "Descreva a edição desejada."; return; }
    try {
      editStatus.textContent = "Enviando imagem para edição…"; resultBox.textContent = "";
      const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "edit-image", imageData: selectedImage, prompt }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || "Falha ao editar a imagem.");
      const img = document.createElement("img"); img.className = "generated-image"; img.alt = "Imagem editada pela DG IA"; img.src = data.dataURI;
      resultBox.replaceChildren(img); editStatus.textContent = "Imagem editada pelo serviço " + (data.provider || "configurado") + ".";
    } catch (e) { editStatus.textContent = e.message; }
  });
})();
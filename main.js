"use strict";
const { app, BrowserWindow, globalShortcut, ipcMain, session, Menu, shell, protocol, net, dialog } = require("electron");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { spawn } = require("child_process");

const WWW = path.join(__dirname, "www");
let win = null;

// O app é servido por um endereço próprio (app://dg). Assim o navegador interno
// consegue guardar em cache o modelo de voz, o que não acontece com arquivos soltos.
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

function createWindow() {
  win = new BrowserWindow({
    width: 460,
    height: 780,
    minWidth: 360,
    minHeight: 520,
    title: "DG IA",
    backgroundColor: "#0a1017",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadURL("app://dg/index.html");
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.on("closed", () => { win = null; });
}

/* Pergunta se o DG deve ser o padrão deste computador (abrir sozinho quando o Windows liga). */
function prefsFile() { return path.join(app.getPath("userData"), "prefs.json"); }
function readPrefs() { try { return JSON.parse(fs.readFileSync(prefsFile(), "utf8")); } catch (e) { return {}; } }
function writePrefs(p) { try { fs.writeFileSync(prefsFile(), JSON.stringify(p)); } catch (e) {} }
function applyAutostart(on) {
  try { app.setLoginItemSettings({ openAtLogin: on, path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath }); } catch (e) {}
}
async function askDefault() {
  const r = await dialog.showMessageBox(win || undefined, {
    type: "question",
    buttons: ["Sim, configurar", "Agora não"],
    defaultId: 0,
    cancelId: 1,
    title: "DG Assistente",
    message: "Deseja configurar a DG IA para iniciar com este computador?",
    detail: process.platform === "win32" ? "No Windows, a DG IA pode iniciar com o sistema e abrir com Ctrl + Alt + D. Isso não substitui o assistente padrão do Windows. Você pode mudar ou remover essa escolha em Ajustes." : "A DG IA pode configurar a inicialização automática quando o sistema permitir. Você pode mudar ou remover essa escolha em Ajustes."
  });
  const on = r.response === 0;
  writePrefs(Object.assign(readPrefs(), { asked: true, autostart: on, choice: on ? "yes" : "no" }));
  applyAutostart(on);
  return on;
}

function toggleWindow() {
  if (!win) { createWindow(); return; }
  if (win.isVisible() && win.isFocused()) win.hide();
  else { win.show(); win.focus(); try { win.webContents.send("dg:summon"); } catch (e) {} }
}

app.on("second-instance", () => {
  if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
});

app.whenReady().then(() => {
  protocol.handle("app", (request) => {
    const url = new URL(request.url);
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    const file = path.normalize(path.join(WWW, rel));
    if (!file.startsWith(WWW)) return new Response("Acesso negado", { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });

  const ses = session.defaultSession;
  // Microfone só é liberado após uma decisão explícita da pessoa usuária.
  // A autorização vale apenas durante esta execução do aplicativo.
  let microphonePermissionGranted = false;
  ses.setPermissionRequestHandler(async (wc, permission, callback, details) => {
    const requestsAudio = permission === "audioCapture" ||
      (permission === "media" && (!details || !Array.isArray(details.mediaTypes) ||
        (details.mediaTypes.includes("audio") && !details.mediaTypes.includes("video"))));
    if (!requestsAudio) { callback(false); return; }
    try {
      const choice = await dialog.showMessageBox(wc, {
        type: "question",
        buttons: ["Permitir microfone", "Não permitir"],
        defaultId: 1,
        cancelId: 1,
        title: "Permissão de microfone — DG IA",
        message: "A DG IA quer acessar o microfone.",
        detail: "O acesso é usado quando você ativa recursos de voz. Você pode negar a solicitação; sem permissão, use a digitação."
      });
      microphonePermissionGranted = choice.response === 0;
      callback(microphonePermissionGranted);
    } catch (_) {
      callback(false);
    }
  });
  ses.setPermissionCheckHandler((_wc, permission, _origin, details) => {
    const requestsAudio = permission === "audioCapture" ||
      (permission === "media" && (!details || !Array.isArray(details.mediaTypes) ||
        (details.mediaTypes.includes("audio") && !details.mediaTypes.includes("video"))));
    return requestsAudio && microphonePermissionGranted;
  });

  createWindow();
  // Atalho global: Ctrl + Alt + D abre ou esconde o DG de qualquer programa.
  globalShortcut.register("Control+Alt+D", toggleWindow);
  if (app.isPackaged) {
    const prefs = readPrefs();
    if (prefs.asked) applyAutostart(!!prefs.autostart);
    else setTimeout(() => { askDefault(); }, 1500);
  }
});

ipcMain.handle("dg:default", () => askDefault());
ipcMain.handle("dg:prefs:get", () => { const p = readPrefs(); return { asked: !!p.asked, autostart: !!p.autostart, choice: p.choice || "" }; });
ipcMain.handle("dg:prefs:reset", () => { writePrefs({ asked: true, autostart: false, choice: "no" }); applyAutostart(false); return true; });

// A chamada à IA sai pelo processo principal (evita bloqueios de CORS). Não há chave no app:
// o endereço é do serviço próprio do projeto e a chave fica só no servidor.
const WINDOWS_APP_COMMANDS = { calculator: "calc.exe", notepad: "notepad.exe", explorer: "explorer.exe" };
const LINUX_APP_COMMANDS = { calculator: "gnome-calculator", notepad: "gedit", explorer: "nautilus", terminal: "x-terminal-emulator" };
const MAC_APP_COMMANDS = { calculator: "Calculator", notepad: "TextEdit", explorer: "Finder", terminal: "Terminal", roblox_studio: "Roblox Studio" };
const APP_PROTOCOLS = { spotify: "spotify:", whatsapp: "whatsapp:", discord: "discord:", steam: "steam:", instagram: "instagram:", tiktok: "snssdk1233:", chrome: "googlechrome:", edge: "microsoft-edge:", telegram: "tg:", youtube: "https://www.youtube.com", youtube_music: "https://music.youtube.com", gmail: "https://mail.google.com", maps: "https://maps.google.com", netflix: "https://www.netflix.com", facebook: "https://www.facebook.com", messenger: "https://www.messenger.com", x: "https://x.com", pinterest: "https://www.pinterest.com", reddit: "https://www.reddit.com", photos: "https://photos.google.com", drive: "https://drive.google.com", calendar: "https://calendar.google.com", keep: "https://keep.google.com", play_store: "https://play.google.com/store", roblox: "https://www.roblox.com", apple_music: "https://music.apple.com", deezer: "https://www.deezer.com", tidal: "https://tidal.com", soundcloud: "https://soundcloud.com", amazon_music: "https://music.amazon.com" };
const MUSIC_SEARCH_URLS = {
  spotify: q => "https://open.spotify.com/search/" + encodeURIComponent(q),
  youtube_music: q => "https://music.youtube.com/search?q=" + encodeURIComponent(q),
  youtube: q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q),
  apple_music: q => "https://music.apple.com/search?term=" + encodeURIComponent(q),
  deezer: q => "https://www.deezer.com/search/" + encodeURIComponent(q),
  tidal: q => "https://tidal.com/search?q=" + encodeURIComponent(q),
  soundcloud: q => "https://soundcloud.com/search?q=" + encodeURIComponent(q),
  amazon_music: q => "https://music.amazon.com/search/" + encodeURIComponent(q)
};
ipcMain.handle("dg:open-app", async (_event, name) => {
  const key = String(name || "").toLowerCase().replace(/[^a-z0-9_]/g, "");
  try {
    const command = process.platform === "win32" ? WINDOWS_APP_COMMANDS[key] : process.platform === "linux" ? LINUX_APP_COMMANDS[key] : null;
    const macApp = process.platform === "darwin" ? MAC_APP_COMMANDS[key] : null;
    if (macApp) {
      return await new Promise(resolve => {
        const child = spawn("open", ["-a", macApp], { detached: true, stdio: "ignore" });
        child.once("spawn", () => { child.unref(); resolve({ ok: true, app: key }); });
        child.once("error", () => resolve({ ok: false, error: "O aplicativo não está instalado ou não está disponível neste Mac." }));
      });
    }
    if (command) {
      return await new Promise(resolve => {
        const child = spawn(command, [], { detached: true, stdio: "ignore", windowsHide: true });
        child.once("spawn", () => { child.unref(); resolve({ ok: true, app: key }); });
        child.once("error", () => resolve({ ok: false, error: "O aplicativo não está instalado ou não está disponível nesta distribuição." }));
      });
    }
    if (APP_PROTOCOLS[key]) { await shell.openExternal(APP_PROTOCOLS[key]); return { ok: true, app: key }; }
    return { ok: false, error: "Este aplicativo ainda não tem abertura direta integrada neste sistema." };
  } catch (e) { return { ok: false, error: "Não consegui abrir o aplicativo. Verifique se está instalado." }; }
});
ipcMain.handle("dg:play-music", async (_event, { query, provider }) => {
  const q = String(query || "").trim().slice(0, 180), p = String(provider || "spotify");
  if (!q || !MUSIC_SEARCH_URLS[p]) return { ok: false, error: "Informe a música e um streaming compatível." };
  try { await shell.openExternal(MUSIC_SEARCH_URLS[p](q)); return { ok: true, provider: p, query: q, mode: "search" }; }
  catch (e) { return { ok: false, error: "Não consegui abrir o streaming escolhido." }; }
});

// Controle do Spotify no aplicativo desktop. Android usa o plugin nativo DgDevice.
function runSpotifyCommand(command, args = []) {
  return new Promise(resolve => {
    const child = spawn(command, args, { windowsHide: true, stdio: "ignore" });
    child.once("error", error => resolve({ ok: false, error: String(error && error.message || "Comando de mídia indisponível.") }));
    child.once("exit", code => resolve(code === 0 ? { ok: true } : { ok: false, error: "O Spotify não respondeu ao comando de mídia. Confirme se está instalado e aberto." }));
  });
}
ipcMain.handle("dg:spotify-control", async (_event, action) => {
  const command = action === "next" ? "next" : action === "play" ? "play" : "";
  if (!command) return { ok: false, error: "Comando do Spotify inválido." };
  try {
    if (process.platform === "darwin") {
      const script = command === "next" ? 'tell application "Spotify" to next track' : 'tell application "Spotify" to play';
      const result = await runSpotifyCommand("osascript", ["-e", script]);
      return result.ok ? { ok: true, action: command, mode: "desktop" } : result;
    }
    if (process.platform === "linux") {
      const result = await runSpotifyCommand("playerctl", ["--player=spotify", command === "next" ? "next" : "play"]);
      return result.ok ? { ok: true, action: command, mode: "desktop" } : { ok: false, error: "No Linux, instale o playerctl e deixe o Spotify aberto para controlar a reprodução." };
    }
    if (process.platform === "win32") {
      try { await shell.openExternal("spotify:"); } catch (e) {}
      const vk = command === "next" ? "0xB0" : "0xB3";
      const script = "Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public static class DGMediaKey { [DllImport(\"user32.dll\")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo); }'; [DGMediaKey]::keybd_event(" + vk + ",0,0,[UIntPtr]::Zero); [DGMediaKey]::keybd_event(" + vk + ",0,2,[UIntPtr]::Zero)";
      const result = await runSpotifyCommand("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script]);
      return result.ok ? { ok: true, action: command, mode: command === "play" ? "windows-media-toggle" : "desktop" } : { ok: false, error: "Não consegui enviar o comando de mídia do Windows." };
    }
    return { ok: false, error: "Controle direto do Spotify não disponível neste sistema." };
  } catch (e) { return { ok: false, error: String(e && e.message || "Falha no controle do Spotify.") }; }
});

ipcMain.handle("dg:ai", async (_event, { endpoint, body }) => {
  try {
    if (!/^https:\/\//i.test(String(endpoint || ""))) return { status: 0, data: null, error: "Serviço de IA não configurado." };
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    return { status: res.status, data };
  } catch (e) {
    return { status: 0, data: null, error: String(e && e.message || e) };
  }
});

app.on("window-all-closed", () => { app.quit(); });
app.on("will-quit", () => { globalShortcut.unregisterAll(); });

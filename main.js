"use strict";
const { app, BrowserWindow, globalShortcut, ipcMain, session, Menu, shell, protocol, net, dialog } = require("electron");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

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
    title: "DG",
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
    buttons: ["Sim, deixar como padrão", "Agora não"],
    defaultId: 0,
    cancelId: 1,
    title: "DG",
    message: "Deixar o DG como padrão neste computador?",
    detail: "O DG abre sozinho quando o Windows liga e fica pronto para você chamar com Ctrl + Alt + D. Você pode mudar isso depois em Ajustes."
  });
  const on = r.response === 0;
  writePrefs(Object.assign(readPrefs(), { asked: true, autostart: on }));
  applyAutostart(on);
  return on;
}

function toggleWindow() {
  if (!win) { createWindow(); return; }
  if (win.isVisible() && win.isFocused()) win.hide();
  else { win.show(); win.focus(); }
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
  ses.setPermissionRequestHandler((wc, permission, cb) => cb(permission === "media" || permission === "audioCapture"));
  ses.setPermissionCheckHandler((wc, permission) => permission === "media" || permission === "audioCapture");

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

// A chamada à IA sai pelo processo principal para evitar bloqueios de CORS.
ipcMain.handle("dg:anthropic", async (_event, { key, body }) => {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01"
      },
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

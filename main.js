"use strict";
const { app, BrowserWindow, globalShortcut, ipcMain, session, Menu, shell, protocol, net } = require("electron");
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

  // Abre o DG sozinho quando o Windows liga (instalado ou portátil).
  try {
    if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: true, path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath });
  } catch (e) {}

  createWindow();
  // Atalho global: Ctrl + Alt + D abre ou esconde o DG de qualquer programa.
  globalShortcut.register("Control+Alt+D", toggleWindow);
});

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

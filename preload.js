"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("dgNative", {
  ai: (endpoint, body) => ipcRenderer.invoke("dg:ai", { endpoint, body }),
  openApp: (name) => ipcRenderer.invoke("dg:open-app", name),
  playMusic: (query, provider) => ipcRenderer.invoke("dg:play-music", { query, provider }),
  spotifyControl: (action) => ipcRenderer.invoke("dg:spotify-control", action),
  setDefault: () => ipcRenderer.invoke("dg:default"),
  getPrefs: () => ipcRenderer.invoke("dg:prefs:get"),
  resetPrefs: () => ipcRenderer.invoke("dg:prefs:reset"),
  onSummon: (cb) => ipcRenderer.on("dg:summon", () => { try { cb(); } catch (e) {} })
});

"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("dgNative", {
  anthropic: (key, body) => ipcRenderer.invoke("dg:anthropic", { key, body }),
  setDefault: () => ipcRenderer.invoke("dg:default")
});

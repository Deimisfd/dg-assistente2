"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("www/js/screen-share.js", "utf8");

function createElement() {
  return {
    disabled: false,
    hidden: false,
    textContent: "",
    srcObject: null,
    listeners: {},
    addEventListener(name, callback) { this.listeners[name] = callback; },
    async play() {},
    pause() {},
    async click() { return this.listeners.click(); }
  };
}

function boot(getDisplayMedia) {
  const elements = {
    screenShareStart: createElement(),
    screenShareStop: createElement(),
    screenShareStatus: createElement(),
    screenSharePreviewWrap: createElement(),
    screenSharePreview: createElement()
  };
  const window = { listeners: {}, addEventListener(name, callback) { this.listeners[name] = callback; } };
  elements.screenShareStop.disabled = true;
  elements.screenSharePreviewWrap.hidden = true;
  const navigator = getDisplayMedia === undefined
    ? {}
    : { mediaDevices: { getDisplayMedia } };
  vm.runInNewContext(source, {
    document: { getElementById: (id) => elements[id] },
    navigator,
    window
  });
  return { elements, window };
}

test("usa fallback quando getDisplayMedia não existe", async () => {
  const { elements } = boot(undefined);
  await elements.screenShareStart.click();
  assert.match(elements.screenShareStatus.textContent, /indisponível/i);
  assert.equal(elements.screenShareStart.disabled, false);
  assert.equal(elements.screenShareStop.disabled, true);
});

test("inicia somente após clique e encerra todas as faixas pelo botão", async () => {
  let requests = 0;
  let stopped = 0;
  const track = { addEventListener() {}, stop() { stopped += 1; } };
  const stream = { getVideoTracks: () => [track], getTracks: () => [track] };
  const { elements } = boot(async (options) => {
    requests += 1;
    assert.equal(options.audio, false);
    return stream;
  });

  assert.equal(requests, 0);
  await elements.screenShareStart.click();
  assert.equal(requests, 1);
  assert.equal(elements.screenSharePreview.srcObject, stream);
  assert.equal(elements.screenSharePreviewWrap.hidden, false);
  assert.equal(elements.screenShareStop.disabled, false);

  await elements.screenShareStop.click();
  assert.equal(stopped, 1);
  assert.equal(elements.screenSharePreview.srcObject, null);
  assert.equal(elements.screenSharePreviewWrap.hidden, true);
  assert.equal(elements.screenShareStop.disabled, true);
  assert.match(elements.screenShareStatus.textContent, /encerrado por você/i);
});

test("interrompe todas as faixas se o seletor não retornar vídeo", async () => {
  let stopped = 0;
  const audioLikeTrack = { stop() { stopped += 1; } };
  const stream = {
    getVideoTracks: () => [],
    getTracks: () => [audioLikeTrack]
  };
  const { elements } = boot(async () => stream);

  await elements.screenShareStart.click();

  assert.equal(stopped, 1);
  assert.equal(elements.screenSharePreview.srcObject, null);
  assert.equal(elements.screenSharePreviewWrap.hidden, true);
  assert.equal(elements.screenShareStart.disabled, false);
  assert.equal(elements.screenShareStop.disabled, true);
  assert.match(elements.screenShareStatus.textContent, /não foi possível iniciar/i);
});

test("trata cancelamento/permissão negada sem manter captura", async () => {
  const error = Object.assign(new Error("permission denied"), { name: "NotAllowedError" });
  const { elements } = boot(async () => { throw error; });
  await elements.screenShareStart.click();
  assert.match(elements.screenShareStatus.textContent, /cancelado ou permissão negada/i);
  assert.equal(elements.screenShareStart.disabled, false);
  assert.equal(elements.screenShareStop.disabled, true);
});

test("encerra a prévia quando a pessoa interrompe pelo seletor do sistema", async () => {
  let endedHandler = null;
  let stopped = 0;
  const track = {
    addEventListener(name, callback) {
      if (name === "ended") endedHandler = callback;
    },
    stop() { stopped += 1; }
  };
  const stream = { getVideoTracks: () => [track], getTracks: () => [track] };
  const { elements } = boot(async () => stream);

  await elements.screenShareStart.click();
  assert.equal(typeof endedHandler, "function");
  endedHandler();

  assert.equal(stopped, 1);
  assert.equal(elements.screenSharePreview.srcObject, null);
  assert.equal(elements.screenSharePreviewWrap.hidden, true);
  assert.equal(elements.screenShareStop.disabled, true);
  assert.match(elements.screenShareStatus.textContent, /encerrado pelo seletor/i);
});

test("encerra a captura e limpa a prévia ao sair da página", async () => {
  let stopped = 0;
  const track = {
    addEventListener() {},
    stop() { stopped += 1; }
  };
  const stream = { getVideoTracks: () => [track], getTracks: () => [track] };
  const { elements, window } = boot(async () => stream);

  await elements.screenShareStart.click();
  assert.equal(elements.screenSharePreview.srcObject, stream);
  assert.equal(typeof window.listeners.pagehide, "function");

  window.listeners.pagehide();

  assert.equal(stopped, 1);
  assert.equal(elements.screenSharePreview.srcObject, null);
  assert.equal(elements.screenSharePreviewWrap.hidden, true);
  assert.equal(elements.screenShareStart.disabled, false);
  assert.equal(elements.screenShareStop.disabled, true);
  assert.match(elements.screenShareStatus.textContent, /encerrado ao sair da página/i);
});

test("mantém a captura de tela bloqueada no Electron até existir seletor nativo explícito", () => {
  const mainSource = fs.readFileSync("main.js", "utf8");

  assert.match(mainSource, /if\s*\(!requestsAudio\)\s*\{\s*callback\(false\);\s*return;\s*\}/);
  assert.match(mainSource, /return\s+requestsAudio\s*&&\s*microphonePermissionGranted\s*;/);
  assert.doesNotMatch(mainSource, /callback\(true\)\s*;[^}]*display-capture/i);
});

test("nega display-capture separadamente da autorização de microfone no Electron", () => {
  const mainSource = fs.readFileSync("main.js", "utf8");
  const permissionClassifier = mainSource.match(/const requestsAudio = ([\s\S]*?);\s*if\s*\(!requestsAudio\)/);
  assert.ok(permissionClassifier, "classificador de permissões deve existir");
  assert.doesNotMatch(permissionClassifier[1], /display-capture/i);
  assert.match(mainSource, /if\s*\(!requestsAudio\)\s*\{\s*callback\(false\);\s*return;\s*\}/);
  assert.match(mainSource, /return\s+requestsAudio\s*&&\s*microphonePermissionGranted\s*;/);
});

test("mantém o módulo de compartilhamento restrito à prévia local", () => {
  assert.doesNotMatch(source, /\\bfetch\\s*\\(/);
  assert.doesNotMatch(source, /\\bXMLHttpRequest\\b|\\bWebSocket\\b/);
  assert.doesNotMatch(source, /\\bMediaRecorder\\b/);
  assert.match(source, /Prévia local/);
});

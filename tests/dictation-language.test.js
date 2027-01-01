"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("www/shim.js", "utf8");
const match = source.match(/function resolveRecognitionLanguage\(lang\) \{[\s\S]*?\n  \}/);
assert.ok(match, "normalizador de idioma deve existir no shim de ditado");
const resolveRecognitionLanguage = vm.runInNewContext(
  "(" + match[0] + ")",
  {}
);

test("normaliza inglês genérico e variantes regionais para en-US", () => {
  assert.equal(resolveRecognitionLanguage("en"), "en-US");
  assert.equal(resolveRecognitionLanguage("en-GB"), "en-US");
  assert.equal(resolveRecognitionLanguage("EN-au"), "en-US");
});

test("normaliza português e variantes regionais para pt-BR", () => {
  assert.equal(resolveRecognitionLanguage("pt"), "pt-BR");
  assert.equal(resolveRecognitionLanguage("pt-PT"), "pt-BR");
  assert.equal(resolveRecognitionLanguage("PT-br"), "pt-BR");
});

test("aceita separador underscore e mantém fallback explícito para idiomas não suportados", () => {
  assert.equal(resolveRecognitionLanguage("en_GB"), "en-US");
  assert.equal(resolveRecognitionLanguage("fr-FR"), "pt-BR");
  assert.equal(resolveRecognitionLanguage(""), "pt-BR");
  assert.equal(resolveRecognitionLanguage(null), "pt-BR");
});

test("preserva o idioma solicitado quando o reconhecimento principal falha e ativa Whisper", async () => {
  const emitterMatch = source.match(/function emitter\(\) \{[\s\S]*?\n  \}/);
  const fallbackMatch = source.match(/function withFallback\(primary, makeFallback\) \{[\s\S]*?\n  \}/);
  assert.ok(emitterMatch, "emissor de eventos deve existir");
  assert.ok(fallbackMatch, "adaptador de fallback deve existir");

  const createWithFallback = vm.runInNewContext(
    "(function () { " + emitterMatch[0] + "; return " + fallbackMatch[0] + "; })()",
    {}
  );
  let fallbackLanguage = null;
  let fallbackStarted = false;
  const primary = {
    onPartial() {}, onFinal() {}, onState() {},
    setLanguage() {},
    async start() { throw new Error("Web Speech indisponível"); },
    async stop() {}
  };
  const fallback = {
    onPartial() {}, onFinal() {}, onState() {},
    setLanguage(lang) { fallbackLanguage = lang; },
    async start() { fallbackStarted = true; },
    async stop() {}
  };

  const dictation = createWithFallback(primary, () => fallback);
  dictation.setLanguage("en-US");
  await dictation.start();

  assert.equal(fallbackLanguage, "en-US");
  assert.equal(fallbackStarted, true);
});

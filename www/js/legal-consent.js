(() => {
  "use strict";
  const VERSION = "1.0";
  const KEY = "dg:legal-acknowledgement";
  const gate = document.getElementById("legalConsentGate");
  const terms = document.getElementById("legalTermsAccepted");
  const privacy = document.getElementById("legalPrivacyAcknowledged");
  const button = document.getElementById("legalAcceptButton");
  if (!gate || !terms || !privacy || !button) return;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) {}
  if (saved && saved.version === VERSION && saved.termsAccepted === true && saved.privacyAcknowledged === true) {
    gate.hidden = true;
    return;
  }
  gate.hidden = false;
  const update = () => { button.disabled = !(terms.checked && privacy.checked); };
  terms.addEventListener("change", update);
  privacy.addEventListener("change", update);
  button.addEventListener("click", () => {
    if (!(terms.checked && privacy.checked)) return;
    const record = {
      version: VERSION,
      termsAccepted: true,
      privacyAcknowledged: true,
      acceptedAt: new Date().toISOString()
    };
    try { localStorage.setItem(KEY, JSON.stringify(record)); } catch (_) {}
    gate.hidden = true;
    window.dispatchEvent(new CustomEvent("dg:legal-acknowledged", { detail: { version: VERSION } }));
  });
  update();
})();

/**
 * View — small DOM helpers (pages keep their own markup).
 */
(function (global) {
  'use strict';

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(el, text) {
    if (!el) return;
    el.textContent = text == null ? '' : String(text);
  }

  function setHtml(el, html) {
    if (!el) return;
    el.innerHTML = html == null ? '' : String(html);
  }

  function show(el, on) {
    if (!el) return;
    if (on) el.removeAttribute('hidden');
    else el.setAttribute('hidden', '');
  }

  global.KapetaMvc = global.KapetaMvc || {};
  global.KapetaMvc.DomView = {
    qs: qs,
    qsa: qsa,
    byId: byId,
    setText: setText,
    setHtml: setHtml,
    show: show,
  };
})(typeof window !== 'undefined' ? window : globalThis);

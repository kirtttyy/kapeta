/**
 * KapeTa MVC bootstrap (Vanilla JS).
 *
 * Model      → js/kapeta/models/
 * View       → js/kapeta/views/  + php/views/*.html
 * Controller → js/kapeta/controllers/  (+ chrome.js / owner-chrome.js)
 *
 * Existing page controllers keep working; helpers are on window.KapetaMvc.
 */
(function (global) {
  'use strict';

  global.KapetaMvc = global.KapetaMvc || {};
  global.KapetaMvc.ready = true;
  global.KapetaMvc.version = '1';

  try {
    document.documentElement.setAttribute('data-kapeta-mvc', '1');
  } catch (_) {}
})(typeof window !== 'undefined' ? window : globalThis);

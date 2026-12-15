/**
 * Model — localStorage / session helpers (shared app state).
 */
(function (global) {
  'use strict';

  function get(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw == null || raw === '') return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  }

  function getRaw(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function setRaw(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  global.KapetaMvc = global.KapetaMvc || {};
  global.KapetaMvc.StorageModel = {
    get: get,
    set: set,
    remove: remove,
    getRaw: getRaw,
    setRaw: setRaw,
  };
})(typeof window !== 'undefined' ? window : globalThis);

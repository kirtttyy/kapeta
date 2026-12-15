/**
 * Model — café catalog from /data/shops.json
 */
(function (global) {
  'use strict';

  var cache = null;
  var inflight = null;

  function loadShops() {
    if (cache) return Promise.resolve(cache);
    if (inflight) return inflight;
    inflight = fetch('/data/shops.json', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('shops_load_failed');
        return res.json();
      })
      .then(function (data) {
        cache = data;
        inflight = null;
        return data;
      })
      .catch(function (err) {
        inflight = null;
        throw err;
      });
    return inflight;
  }

  function clearCache() {
    cache = null;
  }

  global.KapetaMvc = global.KapetaMvc || {};
  global.KapetaMvc.ShopModel = {
    loadShops: loadShops,
    clearCache: clearCache,
  };
})(typeof window !== 'undefined' ? window : globalThis);

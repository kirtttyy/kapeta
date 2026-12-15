/**
 * Model — Google Identity Services (client-side).
 * Requires GOOGLE_CLIENT_ID on the server (exposed via /api/public-config).
 */
(function (global) {
  'use strict';

  var PENDING_KEY = 'kapeta-google-pending';
  var clientIdCache = null;
  var scriptLoading = null;

  function loadConfig() {
    if (clientIdCache !== null) return Promise.resolve(clientIdCache);
    return fetch('/api/public-config', { cache: 'no-store' })
      .then(function (r) {
        return r.json();
      })
      .then(function (cfg) {
        clientIdCache = (cfg && cfg.googleClientId) || '';
        return clientIdCache;
      })
      .catch(function () {
        clientIdCache = '';
        return '';
      });
  }

  function loadGis() {
    if (global.google && global.google.accounts && global.google.accounts.id) {
      return Promise.resolve();
    }
    if (scriptLoading) return scriptLoading;
    scriptLoading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = function () {
        resolve();
      };
      s.onerror = function () {
        scriptLoading = null;
        reject(new Error('Could not load Google Sign-In.'));
      };
      document.head.appendChild(s);
    });
    return scriptLoading;
  }

  function decodeJwtPayload(credential) {
    try {
      var part = String(credential).split('.')[1];
      var json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(json);
    } catch (_) {
      return {};
    }
  }

  function setPending(credential) {
    var payload = decodeJwtPayload(credential);
    var pending = {
      credential: credential,
      email: String(payload.email || '').toLowerCase(),
      firstName: String(payload.given_name || '').trim(),
      lastName: String(payload.family_name || '').trim(),
      picture: String(payload.picture || '').trim(),
      at: Date.now(),
    };
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    } catch (_) {}
    return pending;
  }

  function getPending() {
    try {
      var raw = sessionStorage.getItem(PENDING_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || !p.credential || !p.email) return null;
      // 30 minutes
      if (Date.now() - Number(p.at || 0) > 30 * 60 * 1000) {
        clearPending();
        return null;
      }
      return p;
    } catch (_) {
      return null;
    }
  }

  function clearPending() {
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch (_) {}
  }

  function prompt(clientId) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var finish = function (err, cred) {
        if (done) return;
        done = true;
        if (err) reject(err);
        else resolve(cred);
      };
      try {
        global.google.accounts.id.initialize({
          client_id: clientId,
          callback: function (resp) {
            if (resp && resp.credential) finish(null, resp.credential);
            else finish(new Error('Google sign-in was cancelled.'));
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        // One-tap may not show; fall back to OAuth code button via prompt.
        global.google.accounts.id.prompt(function (notification) {
          if (
            notification &&
            (notification.isNotDisplayed && notification.isNotDisplayed()) ||
            (notification.isSkippedMoment && notification.isSkippedMoment())
          ) {
            // Use oauth2 token client popup as fallback
            if (!global.google.accounts.oauth2) {
              finish(new Error('Google Sign-In is blocked in this browser. Allow pop-ups and try again.'));
              return;
            }
            // GIS button render path — caller should use renderButton instead if prompt fails
            finish(new Error('PROMPT_SKIPPED'));
          }
        });
      } catch (e) {
        finish(e);
      }
    });
  }

  /**
   * Render official Google button into a container, resolve with credential string.
   */
  function renderButton(container, clientId, text) {
    return new Promise(function (resolve, reject) {
      if (!container) {
        reject(new Error('Missing Google button container.'));
        return;
      }
      container.innerHTML = '';
      try {
        global.google.accounts.id.initialize({
          client_id: clientId,
          callback: function (resp) {
            if (resp && resp.credential) resolve(resp.credential);
            else reject(new Error('Google sign-in was cancelled.'));
          },
          auto_select: false,
          ux_mode: 'popup',
        });
        global.google.accounts.id.renderButton(container, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: text || 'continue_with',
          width: Math.min(360, container.clientWidth || 320),
          logo_alignment: 'left',
        });
      } catch (e) {
        reject(e);
      }
    });
  }

  function authHeaders() {
    var h = { 'content-type': 'application/json', 'x-kt-device': '' };
    try {
      var id = localStorage.getItem('kapeta-device-id');
      if (!id) {
        id = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem('kapeta-device-id', id);
      }
      h['x-kt-device'] = id;
    } catch (_) {
      h['x-kt-device'] = 'web';
    }
    return h;
  }

  async function customerGoogleLogin(credential) {
    if (global.Sync && typeof Sync.clearOtherRole === 'function') {
      await Sync.clearOtherRole('customer');
      Sync.assertFree('customer');
    }
    var res = await fetch('/api/sync/auth', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ action: 'c-google', credential: credential }),
      cache: 'no-store',
    });
    var data = await res.json().catch(function () {
      return {};
    });
    if (data.ok && data.token) {
      localStorage.setItem('kapeta-sync-token', data.token);
      localStorage.setItem('kapeta-sync-role', data.role || 'customer');
      if (data.customer && data.customer.id) {
        var map = {};
        map[data.customer.id] = data.customer;
        localStorage.setItem('kapeta-customers', JSON.stringify(map));
      }
      try {
        localStorage.removeItem('kapeta-sync-since');
      } catch (_) {}
      if (global.Sync) {
        if (typeof Sync.start === 'function') Sync.start();
        if (typeof Sync.now === 'function') Sync.now();
      }
      return data;
    }
    var err = new Error(data.error || 'Google sign-in failed.');
    err.code = data.code || '';
    err.email = data.email || '';
    err.firstName = data.firstName || '';
    err.lastName = data.lastName || '';
    err.picture = data.picture || '';
    throw err;
  }

  global.KapetaMvc = global.KapetaMvc || {};
  global.KapetaMvc.GoogleAuth = {
    loadConfig: loadConfig,
    loadGis: loadGis,
    setPending: setPending,
    getPending: getPending,
    clearPending: clearPending,
    renderButton: renderButton,
    prompt: prompt,
    customerGoogleLogin: customerGoogleLogin,
    decodeJwtPayload: decodeJwtPayload,
  };
})(typeof window !== 'undefined' ? window : globalThis);

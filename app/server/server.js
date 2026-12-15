/**
 * KapeTa Express server — static HTML/CSS/JS + REST API (replaces PHP router/API).
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const { config } = require('./lib/config');
const { handleAuth } = require('./lib/auth');
const { syncRun, queueRun, walkinRun } = require('./lib/rules');
const { initStore, withWrite, getStorageMode } = require('./lib/store');

function reqHeaders(req) {
  return {
    'x-kt-device': String(req.get('x-kt-device') || '').trim(),
    'x-kt-token': String(req.get('x-kt-token') || '').trim(),
  };
}

function clientIp(req) {
  const xff = req.get('x-forwarded-for');
  if (xff) return String(xff).split(',')[0].trim();
  return req.ip || req.socket?.remoteAddress || '0.0.0.0';
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: '8mb' }));

const PAGE_MAP = {
  '/': 'customer/home.html',
  '/home': 'customer/home.html',
  '/search': 'customer/search.html',
  '/cafes': 'customer/cafes.html',
  '/about': 'customer/about.html',
  '/ask': 'customer/ask.html',
  '/shop': 'customer/shop.html',
  '/cart': 'customer/cart.html',
  '/orders': 'customer/orders.html',
  '/order': 'customer/order.html',
  '/login': 'customer/login.html',
  '/signup': 'customer/signup.html',
  '/profile': 'customer/profile.html',
  '/owner': 'owner/home.html',
  '/owner/counter': 'owner/counter.html',
  '/owner/orders': 'owner/orders.html',
  '/owner/order': 'owner/order.html',
  '/owner/menu': 'owner/menu.html',
  '/owner/customers': 'owner/customers.html',
  '/owner/reviews': 'owner/reviews.html',
  '/owner/sales': 'owner/sales.html',
  '/owner/share': 'owner/share.html',
  '/owner/announcements': 'owner/announcements.html',
  '/owner/shop': 'owner/shop.html',
  '/owner/login': 'owner/login.html',
  '/owner/register': 'owner/register.html',
  '/owner/pending': 'owner/pending.html',
  '/owner/forgot': 'owner/forgot.html',
  '/admin': 'admin/home.html',
  '/admin/shops': 'admin/shops.html',
  '/admin/shop': 'admin/shop.html',
  '/admin/orders': 'admin/orders.html',
  '/admin/map': 'admin/map.html',
  '/admin/reports': 'admin/reports.html',
  '/admin/activity': 'admin/activity.html',
  '/admin/approvals': 'admin/approvals.html',
  '/admin/announcements': 'admin/announcements.html',
  '/admin/reviews': 'admin/reviews.html',
  '/admin/recovery': 'admin/recovery.html',
  '/admin/accounts': 'admin/accounts.html',
  '/admin/settings': 'admin/settings.html',
  '/admin/login': 'admin/login.html',
};

function sendJson(res, data, status = 200) {
  res.status(status).set({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.json(data);
}

// ——— REST API ———
const authHits = new Map();
function authRateLimited(ip) {
  const now = Date.now();
  let h = authHits.get(ip);
  if (!h || now - h.at > 60000) {
    authHits.set(ip, { n: 1, at: now });
    return false;
  }
  h.n += 1;
  authHits.set(ip, h);
  return h.n > 40;
}

app.post('/api/sync', (req, res) => {
  try {
    const out = withWrite(() => syncRun(reqHeaders(req), req.body || {}));
    sendJson(res, out.json, out.status);
  } catch (e) {
    console.error('[api/sync]', e);
    sendJson(res, { error: 'server', detail: String(e.message || e) }, 503);
  }
});

app.post('/api/sync/auth', async (req, res) => {
  try {
    const ip = clientIp(req) || 'local';
    if (authRateLimited(ip)) {
      return sendJson(res, { ok: false, error: 'Too many tries. Wait a minute.', code: 'RATE' }, 429);
    }
    const out = await handleAuth(reqHeaders(req), req.body || {});
    sendJson(res, out.json, out.status);
  } catch (e) {
    console.error('[api/auth]', e);
    sendJson(
      res,
      { ok: false, error: 'The server is busy. Try again.', code: 'SERVER', detail: String(e.message || e) },
      503
    );
  }
});

app.get('/api/queue', (req, res) => {
  try {
    const orderId = String(req.query.orderId || '');
    const out = withWrite(() => {
      const r = queueRun(reqHeaders(req), orderId);
      return () => r;
    });
    sendJson(res, out.json, out.status);
  } catch (e) {
    console.error('[api/queue]', e);
    sendJson(res, { ok: false, error: 'The server is busy. Try again.' }, 503);
  }
});

app.post('/api/walkin', (req, res) => {
  try {
    const out = withWrite(() => {
      const r = walkinRun(reqHeaders(req), req.body || {});
      return () => r;
    });
    sendJson(res, out.json, out.status);
  } catch (e) {
    console.error('[api/walkin]', e);
    sendJson(res, { ok: false, error: 'The server is busy. Try again.' }, 503);
  }
});

app.get('/api/public-config', (_req, res) => {
  sendJson(res, {
    mock: false,
    engine: 'express',
    storage: getStorageMode(),
    mysql: false,
    googleClientId: config.googleClientId || '',
  });
});

app.get('/api/suggest', (_req, res) => {
  sendJson(res, { fallback: true });
});

app.post('/api/ask', (req, res) => {
  // AI provider port comes later — keep frontend stable with fallback.
  sendJson(res, {
    text: 'Ask AI will connect when AI keys are configured on Express. Browse cafés on Discover for now.',
    picks: [],
    fallback: true,
  });
});

app.get(['/api/media', '/api/media/:id'], (_req, res) => {
  res.status(404).type('text').send('not found');
});

app.get('/data/shops.json', (_req, res) => {
  for (const p of config.shopsPaths) {
    if (fs.existsSync(p)) {
      return res
        .type('application/json')
        .set('Cache-Control', 'public, max-age=60')
        .send(fs.readFileSync(p));
    }
  }
  res.status(404).json({ error: 'not_found' });
});

// ——— Static assets ———
app.use(
  express.static(config.publicDir, {
    etag: true,
    maxAge: '1h',
    setHeaders(res, filePath) {
      if (/\.(html)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-store');
      }
    },
  })
);

// ——— HTML pages (MVC views) ———
app.get(Object.keys(PAGE_MAP), (req, res) => {
  let pathname = req.path;
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  const rel = PAGE_MAP[pathname] || PAGE_MAP['/'];
  const file = path.join(config.viewsDir, rel);
  if (!fs.existsSync(file)) {
    return res.status(503).type('text').send('View missing: ' + rel);
  }
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(file);
});

app.use((req, res) => {
  res.status(404).type('text').send('Not found: ' + req.path);
});

async function boot() {
  const store = await initStore();
  app.listen(config.port, () => {
    console.log(`KapeTa Express → http://localhost:${config.port}/home`);
    console.log(`Storage: ${store.mode}`);
    console.log(`REST: /api/sync /api/sync/auth /api/queue /api/walkin /api/ask /api/suggest`);
  });
}

boot().catch((e) => {
  console.error('[boot] failed', e);
  process.exit(1);
});

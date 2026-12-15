# Run locally

**No MySQL. No PHP. No XAMPP required.**

```bash
cd app
npm install
npm start
```

- API + UI: Express (`server/server.js`)
- Persistence: `data/express-store.json`
- Catalog seed: `data/shops.json` / `public/data/shops.json`

Set `ADMIN_USER` / `ADMIN_PASS` / `PORT` in `.env`.

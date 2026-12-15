# KapeTa

HTML / CSS / Vanilla JS (MVC) + **Express REST API**. **No PHP. No MySQL** — JSON file store only.

```bash
cd app
npm install
npm start
```

Open http://localhost:8080/home

## Layout

```
app/
  server/          ← Express REST + static host
  views/           ← HTML (MVC View)
  public/          ← CSS, JS, assets
    js/kapeta/
      models/
      views/
      controllers/
  data/            ← express-store.json + shops.json
  .env             ← ADMIN_USER / ADMIN_PASS / PORT
```

## API

- `POST /api/sync`
- `POST /api/sync/auth`
- `GET /api/queue`
- `POST /api/walkin`
- `GET /api/suggest` · `POST /api/ask`
- `GET /api/public-config`

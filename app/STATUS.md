# Status: PHP-only

Old Next.js / React / Node stack has been removed from the repo.

## Run

```bash
cd php
copy .env.example .env   # paste DATABASE_URL, Cloudinary, AI, admin, PUBLIC_GOOGLE_CLIENT_ID
php -S localhost:8080 -t public public/router.php
```

http://localhost:8080/home

## Stack
- HTML/PHP views under `views/`
- CSS under `public/css/`
- Vanilla JS: `public/js/kapeta/kapeta.bundle.js` + `pages/`
- PHP APIs under `api/` + `src/`
- Postgres schema: `db/schema.sql`

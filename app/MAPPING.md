# Next → PHP map

## APIs

| Next | PHP |
|------|-----|
| POST /api/sync | api/sync.php |
| POST /api/sync/auth | api/sync-auth.php |
| POST /api/ask | api/ask.php |
| GET /api/suggest | api/suggest.php |
| GET /api/queue | api/queue.php |
| POST /api/walkin | api/walkin.php |
| — | GET /api/public-config |

## Client

| lib/kapeta/*.ts | public/js/kapeta/*.js |
|-----------------|------------------------|

## Pages

Customer `/home`… → `views/customer/*`  
Owner `/owner/*` → `views/owner/*`  
Admin `/admin/*` → `views/admin/*`

## Env

See `.env.example`. `NEXT_PUBLIC_GOOGLE_CLIENT_ID` → `PUBLIC_GOOGLE_CLIENT_ID`.

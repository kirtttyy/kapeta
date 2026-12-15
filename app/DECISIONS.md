# KapeTa product decisions

Locked-in choices for the demo and later build. Do not change casually.

---

## 1. Partner / store session (chosen model)

**Rule:** 1 store account = **1 active device** only.

- If Device A is logged in → Device B **cannot** log in.
- Show a clear message, e.g. *“Already signed in on another device. Log out there first.”*
- This is **not** Mobile Legends kick (second login wins / first gets ejected).
- First device stays in until it **logs out** (or force-logout is used from another device). Closing a tab or the browser does **not** log out.

**Implemented now (demo, one browser):**
- The session belongs to the **device/browser** (`kapeta-device-id` in localStorage), not to a tab. New tabs, reopened windows and later visits stay logged in. `/owner/login` sends an already-logged-in device straight to the dashboard.
- **No idle expiry.** Only the Log out button ends the session.
- **Another device:** a different device id sees "Already signed in on another device" and can use **Force logout** after typing the correct password.
- **Customer:** name (`kapeta-customer-name`) and orders (`kapeta-orders`) are kept on the phone/browser, so the same phone keeps its history and the welcome card is prefilled.
- Activity heartbeat runs while the Partner app is open (for "last active" only).

**Still needs backend:** real cross-device locking (two phones) and server-side sessions. Customer history will move to an account/phone-linked record.

**Scope:**
- Applies to **Partner** (and Admin if shared accounts).
- Does **not** apply to **Customer** (name-only / open session is fine).

**Note:** Real cross-device enforcement needs a server that stores the active session. Pure `localStorage` cannot lock two real phones. Demo stays local until backend.

---

## 2. Order unique identifiers

| Piece | Format | Who uses it |
|--------|--------|-------------|
| **Pickup code** | 4 characters, e.g. `A7K2` | Customer shows / says at counter; Partner can type if QR fails |
| **Order ID** | 10 random characters, e.g. `8ZPHADRXUP` (same alphabet, no `KT-` prefix) | System, QR payload, records |
| **QR payload** | JSON (`app: "KapeTa"`, orderId, code, shop, customer, items, …) | Partner camera / scan |

**Pickup code alphabet (avoid lookalikes):**  
`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`  
(no `I`, `O`, `0`, `1`)

**Store scope (rules):**
- Pickup code is unique among a store's **active** orders (placed / preparing / ready). Regenerated on collision.
- Manual code lookup only searches **that store's** active orders. Another store's code → "No active order with this code here." (no leak).
- QR from another store → "This QR is for another shop."
- Once the Counter scans (Preparing+), the customer page **hides the QR image** and shows status + pickup code text only.

**QR validity:** 20 minutes after checkout. The scan checks in this order:
1. Already picked up (completed) → "Already used".
2. Other shop → "This QR is for another shop."
3. Expired (only if still Placed and never scanned) → "QR expired".

**Old sample ids:** an order id starting with `DEMO-` or flagged `isDemo` is ignored. The app no longer creates them.

---

## 3. Order status words (keep consistent)

`Placed` → `Preparing` → `Ready for pickup` → `Completed`  
(+ `Cancelled`)

- Customer may cancel only while **Placed**.
- After cashier scan → **Preparing**; cancel is locked.

---

## 4. Roles (branding)

- **Customer** → brand **KapeTa**
- **Partner** → wordmark **Partner** only (no KapeTa on store UI)
- **Admin** → platform control (approvals, shop edit, one-way notices); separate login; Partner-style flat sidebar

---

## 5. Customer happy path

Loading screen → Discover → Café menu → Pickup Bag (pickup name + payment choice) → Get pickup ticket → Show pickup QR / code at counter → Review after pickup.

- Discovery first: no name screen. The pickup name is asked once, in the Pickup Bag.
- Customer design lives in `styles/customer.css` and `lib/kapeta/customer.ts` (`Cx`). It is scoped to `html.kt-c`, so Partner and Admin screens are not affected.
- Theme: night from 6 PM to 6 AM, day otherwise; the top-bar button overrides it for the tab.
- Order rules are unchanged. The Customer layer only adds two optional fields to an order: `payChoice` (cash / gcash / card + reference) and `arrivingAt` ("I'm 5 mins away"). They are not in the QR.
- Preview only until the backend exists: queue count and the backup code. Weather is real (Open-Meteo).
- Ask AI is HUSSHUSS KT, a chat page at `/ask` (phone tab bar and Discover button). The AI runs on the server only (`app/api/ask`). Groq is the primary provider (`GROQ_API_KEY`) and Gemini the backup (`GEMINI_API_KEY`); keys live in `.env.local` only. If one provider fails, the next configured one is tried. It is grounded only on the public catalog (`lib/kapeta/shops.json`: cafés, menus, prices, hours), current time and weather in Mati, and the public rules of KapeTa. Owner data, keys, and internals are never sent. Replies with leak terms are replaced by a refusal. If no key is set or the provider fails, the same chat falls back to the rule-based picks ("Offline mode").
- No Barkada shared cart.
- Home base is Mati City, Davao Oriental (founder: Christian Kirt Basog). The catalog starts empty. A café appears after a partner registers and an admin approves it. Default map pin, weather, and route start point are Mati (Baywalk area).
- Customer nav: Discover · Live Map · Cafés · About. No Partner link on the Customer side; owners go to `/owner/login` directly. Route opens inside Live Map (`/search?route=<shopId>`, OSRM road route with straight-line fallback).

---

## 6. Partner Counter (one nav)

- Navbar label: **Counter** (replaces Scan alone).
- **Scan** customer QR / pickup code → order modal (Prepare / Cancel / Open).
- **Add order** (walk-in) when needed — from Counter page or from that modal:
  1. Sheet → search / pick product  
  2. Sheet → size + quantity (same pattern as customer)  
  3. Review → Place → starts as **Preparing** (`source: counter`)
- Walk-in allowed even if shop is Closed for app customers.
- **Payment step** before the order is saved:
  - **Cash:** amount received must cover the total; change is shown and saved.
  - **E-wallet:** pick provider + reference; no change.
  - **Prepare** is disabled until payment is valid. **Cancel** discards the draft (nothing saved).
- After saving, a **wait number** `#N` is shown (see section 9). Walk-in orders are saved as Preparing with `source: counter`.
- Same pickup code + random order id conventions.

---

## 7. Partner Menu pack

- **Reorder:** drag ≡ or ↑↓ — customer menu follows `sortOrder`
- **Duplicate:** copy product for variants
- **Bulk 86:** pause / restore whole category
- **Product photo:** choose & square crop; friendly gallery hint

---

## 8. Admin platform

**Sidebar:**
- Watch: Home · Shops · Orders · Map · Reports · Activity
- For partners: Approvals (approve / suspend) · Announcements · Reviews · Recovery
- Account: Accounts · Settings · Log out

**Shop page:** view only. Admin does not edit the café's profile, location, hours, notes or menu. Those stay with the Partner. Admin can still **approve or suspend** the account, and **send a notice**.

**Announcements:** Admin → Partner only. The café sees them on **Announcements** in the sidebar (with an unread count) and as a popup while they are signed in. No reply. Each notice has its own id, so a send to every café cannot overwrite another.

**Passwords:** Partner changes their own password in Settings → Password (current password required). Admin never sees or resets it.

**Order status:** Only Partner (Counter / Order detail) moves an order forward. Customers can only view and cancel before the scan; their order page updates live.

**Scan:** Only `/owner/counter` (Partner login required). Old `/scan` redirects there.

**Notices:** Admin → Partner only. Partner sees modal (“Got it”). No reply.

**Recovery (forgot password):** Partner taps *Forgot password* → app shows a 4-digit number (`NN NN`) valid for **15 minutes**. Admin opens **Recovery** in the sidebar, matches the store and number, and taps **Approve**. The Partner then sets a new password. The admin never sees or types a password. Each number works once (`used`). Expired or cancelled numbers cannot be used.

---

## 9. Queue numbers (wait #)

- **One queue for everything.** App orders and walk-ins share the same sequence per café (`#1`, `#2`, …). The **server** assigns the number (an app order gets it once it is paid; a walk-in gets it at once through `/api/walkin`), so two counters can never hand out the same number.
- Numbers keep counting inside one **open session**. A finished order never frees its number (after #1 is completed the next order is #2).
- When the café is **closed and opened again by the partner**, a new session starts and numbers restart at `#1` (`sessionNo` on the shop, changed only by the server).
- Opening hours stay display-only; the partner opens and closes the café with the toggle.
- The number is shown to the customer (ticket, "N orders ahead") and to the partner (Home, Orders, Counter, Order detail) as `#N`.
- **Walk-ins are blocked while the café is closed** (UI disabled and server answers 409 `CLOSED`). The server also refuses app orders while closed.
- **Close guard.** Before the café closes, a modal lists anything unfinished: payment to check, being prepared, ready but not picked up. These must be finished first (the server enforces it too). Orders still unpaid are only a warning; they are cancelled on close and the customer sees "The café cancelled this order". Sample/DEMO orders never count.

---

## 10. Project structure and URLs

- One **Next.js (TypeScript / TSX)** app. There are **no `.html` files** anywhere; every screen is an `app/**/page.tsx`.
- Clean URLs come from the Next.js routes: `/` (welcome), `/home`, `/search`, `/shop`, `/cart`, `/order`, `/orders`, `/owner/*`, `/admin/*`. `/scan` and `/owner/scan` redirect to `/owner/counter` (see `next.config.mjs`).
- Layout of the code:
  - `app/(customer)/**`, `app/owner/**`, `app/admin/**`: the screens (CSS is loaded per area from `styles/`).
  - `lib/kapeta/app.ts`: all business logic (orders, QR, queue number, payment, session lock, recovery). `owner-ui.ts` and `admin-ui.ts` are the shared sidebars/shells. `shops.json` is the starter catalog (empty; cafés come from registration and live in the database). `vendor.ts` loads Leaflet, Chart.js, and the QR scanner on demand.
- The logic and flow were ported 1:1 from the earlier vanilla version (verified by an 88-check browser test). The ported files carry `// @ts-nocheck`; tighten the types gradually when the backend is added.
- The old BrewHub Next.js app was removed on branch `local-qr-ordering`. It is kept on branch `brewhub-archive`.

---

## 11. Storage limits (demo)

- Data is saved in the browser (localStorage). If the browser is full (for example, a large photo), the app shows **"Storage is full…"** with a friendly message instead of failing silently.
- Passwords are never stored in the browser. Partner, Admin and customer logins are checked on the server (scrypt hashes, section 12).

---

## 12. Shared store (customer phone <-> café counter)

- Orders, accounts, menu/profile edits, reviews, messages and the approval queue are no longer only in each browser. A server store (`lib/kapeta/sync-server.ts`, in Supabase Postgres, see section 19) keeps them and every device syncs through `/api/sync` (about every 2 seconds). Client side: `lib/kapeta/sync.ts` wraps `localStorage` writes into small changes and sends them.
- The server decides who may see/write what:
  - a customer sees only their own orders and can only cancel while the order is still **Placed**;
  - a Partner sees and updates only their own café's orders (status moves forward only);
  - Admin sees everything but never receives passwords.
- Partner and Admin log in on the server (hashed passwords). **One device per café**: a second device is told the store is busy and can choose to log the other one out; the first device is then signed out automatically.
- The data lives in Supabase Postgres (section 19). The old JSON file store (`.data`) is gone.

---

## 13. Partner look and the café logo

- The Partner area now uses the **same design system as the customer app** (`styles/customer.css` tokens, fonts, icons `Cx.i`, day/night theme with the same clock rule and a toggle). `styles/partner.css` (scoped to `html.kt-p`) only adds the Partner layout. Admin is not affected.
- Layout: left sidebar on desktop; top bar + bottom tabs on phone. The **Open / Closed** switch is always in the top bar.
- Everything in the Partner area is for that one café: name, logo, orders, reviews, sales.
- The Partner profile picture is the **café's own logo** (`shop.logo`, uploaded in Settings > Profile or at Register). Until a logo is uploaded a soft monogram (initials) is shown. The same logo appears on customer café cards, the café page cover and tickets.

## 14. Partner features that connect to the customer app

- Sidebar (desktop) / drawer (phone): Run the café = Home, Counter, Orders, Menu. Grow = Customers, Reviews, Sales. Your café = Café page, Settings.
- **Public shop stats**: the server publishes `{active, done, rated, avg}` per café (real orders and reviews only, never the demo samples). Customers see the real queue (`Cx.queue`) and the real rating (`KapeTa.shopRating`) on café cards.
- **Rush mode** (Home): sets `shop.rush`; customers see **Busy now** with +10 min wait.
- **I'm on the way**, **payment choice** (Cash/GCash/Card + GCash ref) reach Home, Orders, Order detail and the Counter scan.
- **Customers** page: people grouped from the café's app orders (pickups, spend, Regular = 3+ pickups, matches Coffee Passport stamps).
- **Reviews** page: average, star breakdown and every review from this café only.
- **Café page**: printable QR poster for `/shop?id=...`, copy link, live café-card preview and a profile checklist.

## 15. Payments, prep time, Passport, reviews and rejecting orders

- **Payments are set by each café** (Settings > Payments): Cash, Card, E-wallet. For E-wallet the café picks wallet **names only** (GCash, Maya, ShopeePay, GoTyme, Other). No images, numbers or reference codes. The customer sees only the accepted ways in the Pickup Bag and on the café page; the Counter (app orders and walk-ins) and Sales follow the same list. `shop.payments`, read through `KapeTa.shopPayments`.
- The customer's pick is `payChoice {method, provider}`. When the cashier taps Prepare, the real way it was paid is saved as `payment` (`KapeTa.recordPayment`). Sales has a **How customers paid** breakdown. The old GCash reference field is gone (old orders with `method: 'gcash'` still display).
- **Prep time** (Settings > Prep time, default 5 min): the wait customers see is `prep + (orders in line x ~40% of prep)`. Rush mode still adds 10 min.
- **Coffee Passport per café** (Settings > Coffee Passport): on/off, orders needed, reward text. One completed app order = one stamp (walk-ins do not count). Customers only see cafés that turned it on, with the café logo, progress bar and "X of N". When the goal is reached, the café taps **Redeem** at the Counter or on the Customers page. This marks the used stamps (`passportRedeemedAt`) and the card starts again.
- **Reviews**: no replies. The café can **ask to remove** a review (optional reason). Until the Admin approves, it stays visible to customers and the café sees "Under review". Admin > Reviews approves (removed for good, and it stops counting in the rating) or keeps it.
- **Reject with a reason**: only for orders that are placed and **not scanned yet**. A sheet asks for a reason (Out of stock, Too busy right now, Closing soon, Wrong or unclear order, Others + text). The customer sees the reason on the ticket. After a scan the order cannot be rejected.
- Not built on purpose: notifications while the app is closed, backup-code restore.

## 16. See more / See less on long lists

- One shared helper (`lib/kapeta/more.ts`) and one button style (`.see-more`). What was opened stays open during live refreshes.
- Limits: Partner Orders **History** 10 (Active, Waiting, Preparing and Ready are never folded), Customers 10 (people with a reward ready are listed first), Reviews 5, Menu 15 (all shown while reordering), Sales recent 3 and top products 3. Customer My Tickets History 5 and Passport 3. Admin Orders 10, Activity 10, Notices 5, Review requests 5.
- Not limited on purpose: the Cafés page, and anything the café must act on right now.

## 17. Customer accounts, payment gate and auto-cancel (replaces the QR / scan flow)

- **Browse free, log in when it matters.** Home, cafés, menus and the map need no account. A login is asked at Add to bag, checkout, My Orders and Profile. The item the customer tapped is kept and added right after login.
- **Accounts**: email + password. Sign up asks for photo (gallery + circle crop), last name, first name, middle initial, contact number, area (GPS button or Central / Madang / Dahican), optional landmark and Terms/Privacy. "Continue with Google" is Google's own button (Google Identity Services). On sign up it uses the form's phone, location and terms; on log in it only works for an existing Google account.
- **Stay signed in**: a session never expires by itself, only Log out ends it. Profile has edit, change password and delete account.
- **Location**: saved on the account and refreshed quietly on open (only if permission is already granted). Customers see real distances. The Partner sees only a badge (km from GPS, or the area picked), never coordinates.
- **Pickup name is automatic** (from the profile). Guest checkout, device identity, manual name input, the customer QR ticket, the Partner scan page and camera are removed.
- **Payment gate**: Preparing / Ready / Completed are refused by the server until `payment.status` is `paid`. Cash / Card: order is placed unpaid, the Partner taps "Payment received". E-wallet: the café sets QR, number and name per wallet (Settings > Payments). The customer pays, uploads a screenshot (+ optional reference) and the order shows "Under review". The Partner approves or turns down with a reason (the customer can re-upload and gets a fresh 20 minutes). Status order is unchanged: placed > preparing > ready > completed.
- **Auto-cancel after 20 minutes unpaid** (`expiresAt`). The timer is paused during review. Checked by the server on every sync, so no background job is needed. Shown as "Not paid in time" (`cancelledBy: system`). Verified by moving `expiresAt` into the past.
- Counter walk-ins and older orders that already have a payment method count as paid (`KapeTa.orderPayment`).
- **One browser = one role.** Customer, Partner and Admin share one token slot, so test them in separate browsers, a private window or two devices.
- **Google sign-in**: the browser gets a Google ID token, and the server checks it with Google (`aud` = `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, verified email) before touching any account. A Google email that already has a password account is not linked automatically (it shows "log in with your email and password"), so a password account cannot be taken over through Google. Google-only accounts have no password until they set one in Profile. The Client ID is public (not a secret); the Google client secret is not used.
- **Google origins**: sign-in only works from the origins listed in the Google client (the Vercel URL and localhost:5173 / 127.0.0.1:5173). Opening the app by LAN IP will not work for Google.
- **Google testing mode**: the consent screen is in Testing, so only listed test users can sign in until the app is published. Publishing needs a home page and a privacy policy URL.
- Phone GPS needs HTTPS, which Vercel gives.

---

## 18. Partner preview and product photo placeholder

- **See what customers see** opens `/shop?id=...&preview=1` in the same tab. It is the real customer café page but view only: no Log in, no top nav or tab bar, no bag, no Add to bag. A bar at the top says Preview and has **Back to partner**.
- A new product starts with a coffee-cup icon (`/no-photo.svg`), not a stock photo. Any product without a photo shows the same icon. The café replaces it with **Choose & crop**.


---

## 19. Database and hosting (Supabase + Vercel + Cloudinary)

- **Database**: Supabase Postgres, reached only from the server through `DATABASE_URL` (Transaction pooler, port 6543). Tables are created by `npm run db:setup` from `db/schema.sql`: `kt_shops`, `kt_products`, `kt_removed_products`, `kt_accounts`, `kt_customers`, `kt_orders`, `kt_reviews`, `kt_messages`, `kt_activity`, `kt_recovery`, `kt_secrets`, `kt_tokens`, `kt_sessions`, plus `kt_meta` (change counter and epoch). Every row is `{ id, data jsonb, rev, deleted }`.
- **Row Level Security is on with no policies** and `anon`/`authenticated` have no grants, so nobody can read these tables through the Supabase public API. Do not add policies and do not put the anon key in the app.
- **How a request works** (`readStore` / `writeStore` in `sync-server.ts`): a write takes one advisory lock for its transaction, loads what other servers changed, runs the rules (which stay synchronous), saves only the records that changed and commits. A plain refresh only checks the counter (one small query) and loads the difference. This is why queue numbers can never repeat, even with several Vercel instances. `scripts/api-test.mjs` proves it (20 walk-ins at once over two servers get 20 different numbers).
- **Photos**: uploaded to Cloudinary on the server before the transaction (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`). The database only holds the https link. If Cloudinary is not set up or refuses the upload, the photo stays as a data URL so nothing is lost, but it makes the database heavier.
- **Environment variables** (set in `.env.local` and in Vercel): `DATABASE_URL`, `CLOUDINARY_*`, `ADMIN_USER`, `ADMIN_PASS` (on Vercel Admin stays locked until it is set), `GROQ_API_KEY`, `GEMINI_API_KEY`. `.env*` is never committed or uploaded (`.gitignore`, `.vercelignore`).
- **Vercel**: `vercel.json` pins the functions to `sin1` (Singapore), next to the database. Hobby plan is for non-commercial use; move to Pro before a real café depends on it.
- **Wipe test data** before going live: `node scripts/db-reset.mjs --yes` (running servers reload automatically). Never run it on live data.
- **Check a deployment**: `node scripts/api-test.mjs <url> [<second url>]` runs the whole flow (register, approve, order, queue, walk-ins, close guard, privacy) against a server.

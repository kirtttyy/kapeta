# Google Sign-In (before database / other platforms)

Works with the **JSON file store** — no MySQL, no Firebase, no extra platforms.

## Setup

1. [Google Cloud Console](https://console.cloud.google.com/) → create/select a project  
2. **APIs & Services → Credentials → Create credentials → OAuth client ID**  
3. Application type: **Web application**  
4. Authorized JavaScript origins: `http://localhost:8080`  
5. Copy **Client ID** into `app/.env`:

```env
GOOGLE_CLIENT_ID=123456789-xxxx.apps.googleusercontent.com
```

6. Restart: `cd app && npm start`

## Behavior

| Screen | Google button |
|--------|----------------|
| **Log in** | If that Google email / `googleSub` already has a KapeTa account → logged in. Else → redirect to signup with Gmail ready. |
| **Sign up** | Connect Google first → **email locked to Gmail** → finish name, phone, photo, location → create account. |

Password signup/login still works as before.

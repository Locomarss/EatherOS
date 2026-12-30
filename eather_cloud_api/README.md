# EatherOS Cloud API

API for EATHER OS chat requests and account sign-in. It proxies AI requests and provides email/password accounts, Google identity verification, web sessions, and short-lived desktop sign-in handoff codes.

## Environment

```powershell
$env:OPENAI_API_KEY="..."
$env:EATHER_CLOUD_MODEL="gpt-4.1-mini"
$env:GOOGLE_CLIENT_ID="...apps.googleusercontent.com"
$env:EATHER_AUTH_DB="C:\eatheros-data\accounts.sqlite3"
$env:EATHER_AUTH_ORIGINS="https://eatheros.vercel.app"
```

For the hosted service, connect the Supabase project to Vercel and provide
`SUPABASE_URL` plus `SUPABASE_SERVICE_ROLE_KEY` (or the integration's
`SUPABASE_SECRET_KEY`). Run `supabase_schema.sql` once in the Supabase SQL
Editor. Local development falls back to SQLite when those variables are absent.

## Run Locally

```powershell
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

Keep the database file on persistent storage. Configure the Google OAuth client as a Web application with the EATHER OS website as an authorized JavaScript origin, then set its public client ID in `GOOGLE_CLIENT_ID`. The API verifies Google ID tokens itself; the client ID is public, and no Google client secret is shipped to the browser or desktop app.

The website stores an opaque, expiring API session token in `sessionStorage` and sends it in the Authorization header. Add every exact website origin to `EATHER_AUTH_ORIGINS`; the source default includes `https://eatheros.vercel.app`.

Then configure the app with:

```json
{
  "cloud_api_url": "http://127.0.0.1:8000/v1",
  "cloud_api_key": "",
  "cloud_model": "",
  "auth_api_url": "https://eatheros.vercel.app"
}
```

The website and desktop app use `https://eatheros.vercel.app` for sign-in. The
website calls the API on its own origin. Manual accounts use scrypt password
hashes. Use HTTPS for every public deployment and back up the persistent
database.

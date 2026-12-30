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
  "auth_api_url": "https://api.eatheros.app"
}
```

The static site defaults to `https://api.eatheros.app` and can be pointed at another API by changing `eatherOSweb/eatherOSweb/auth-config.js`. The email/password service uses SQLite and scrypt password hashes. Use HTTPS for every public deployment and back up the persistent database.

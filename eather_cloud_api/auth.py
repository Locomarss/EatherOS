from __future__ import annotations

import asyncio
import base64
import hashlib
import hmac
import os
import re
import secrets
import time
from typing import Any

from fastapi import APIRouter, HTTPException, Request, Response
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2 import id_token

try:
    from .storage import DuplicateAccount, account_store
except ImportError:  # uvicorn main:app from this directory
    from storage import DuplicateAccount, account_store


router = APIRouter(prefix="/v1/auth", tags=["authentication"])
PUBLIC_GOOGLE_CLIENT_ID = "108011756039-5taq02j3jriobo36dp0ne5fqub4a5a2p.apps.googleusercontent.com"
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", PUBLIC_GOOGLE_CLIENT_ID).strip()
COOKIE_NAME = "eather_session"
COOKIE_SECURE = os.getenv("EATHER_AUTH_COOKIE_SECURE", "true").strip().lower() not in {"0", "false", "no"}
SESSION_SECONDS = 60 * 60 * 24 * 30
ALLOWED_ORIGINS = tuple(
    value.strip().rstrip("/")
    for value in os.getenv(
        "EATHER_AUTH_ORIGINS",
        "https://eatheros.vercel.app,https://eatheros.app,https://www.eatheros.app,http://localhost:5500,http://127.0.0.1:5500",
    ).split(",")
    if value.strip()
)
_EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def _field(row: Any, key: str, default: Any = "") -> Any:
    try:
        value = row[key]
    except (KeyError, IndexError, TypeError):
        return default
    return default if value is None else value


def _profile(row: Any) -> dict[str, str]:
    return {
        "id": str(_field(row, "id")),
        "name": str(_field(row, "name")),
        "email": str(_field(row, "email")),
        "provider": str(_field(row, "provider")),
        "avatar_url": str(_field(row, "avatar_url")),
    }


def _issue_session(user_id: str) -> str:
    token = secrets.token_urlsafe(40)
    account_store.issue_session(
        hashlib.sha256(token.encode()).hexdigest(),
        user_id,
        int(time.time()) + SESSION_SECONDS,
    )
    return token


def _set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=SESSION_SECONDS,
        path="/",
        secure=COOKIE_SECURE,
        httponly=True,
        samesite="lax",
    )


def _current_user(request: Request) -> Any:
    authorization = request.headers.get("authorization", "")
    bearer = authorization[7:].strip() if authorization.lower().startswith("bearer ") else ""
    token = bearer or request.cookies.get(COOKIE_NAME, "")
    if not token:
        raise HTTPException(status_code=401, detail="Inicia sesión para continuar.")
    row = account_store.current_user(
        hashlib.sha256(token.encode()).hexdigest(), int(time.time())
    )
    if row is None:
        raise HTTPException(status_code=401, detail="La sesión venció. Inicia sesión de nuevo.")
    return row


def _require_allowed_origin(request: Request) -> None:
    origin = request.headers.get("origin", "").rstrip("/")
    if origin and origin not in ALLOWED_ORIGINS:
        raise HTTPException(status_code=403, detail="El origen de esta solicitud no está permitido.")


async def _json(request: Request) -> dict[str, Any]:
    try:
        value = await request.json()
    except Exception as exc:
        raise HTTPException(status_code=400, detail="El cuerpo debe ser JSON válido.") from exc
    if not isinstance(value, dict):
        raise HTTPException(status_code=400, detail="El cuerpo debe ser un objeto JSON válido.")
    return value


def _email(value: Any) -> str:
    email = str(value or "").strip().lower()
    if len(email) > 254 or not _EMAIL_RE.fullmatch(email):
        raise HTTPException(status_code=400, detail="Escribe un correo electrónico válido.")
    return email


def _new_user(
    *, email: str, name: str, provider: str,
    password_salt: bytes | None = None, password_hash: bytes | None = None,
    avatar_url: str = "",
) -> Any:
    user_id = secrets.token_urlsafe(18)
    try:
        return account_store.create_user({
            "id": user_id,
            "email": email,
            "name": name,
            "provider": provider,
            "avatar_url": avatar_url,
            "password_salt": password_salt,
            "password_hash": password_hash,
            "created_at": int(time.time()),
        })
    except DuplicateAccount as exc:
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo.") from exc


@router.get("/config")
async def auth_config() -> dict[str, Any]:
    return {"google_client_id": GOOGLE_CLIENT_ID, "google_enabled": bool(GOOGLE_CLIENT_ID)}


@router.post("/register")
async def register(request: Request, response: Response) -> dict[str, Any]:
    _require_allowed_origin(request)
    data = await _json(request)
    email = _email(data.get("email"))
    name = str(data.get("name") or "").strip()
    password = str(data.get("password") or "")
    if len(name) < 2 or len(name) > 80:
        raise HTTPException(status_code=400, detail="Escribe tu nombre (de 2 a 80 caracteres).")
    if len(password) < 8 or len(password) > 256:
        raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 8 caracteres.")
    salt = secrets.token_bytes(16)
    password_hash = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1, dklen=64)
    row = _new_user(
        email=email, name=name, provider="email", password_salt=salt, password_hash=password_hash
    )
    token = _issue_session(str(_field(row, "id")))
    _set_session_cookie(response, token)
    return {"user": _profile(row), "access_token": token}


def _stored_bytes(value: Any) -> bytes:
    if isinstance(value, bytes):
        return value
    try:
        return bytes.fromhex(str(value or ""))
    except ValueError:
        return b""


@router.post("/login")
async def login(request: Request, response: Response) -> dict[str, Any]:
    _require_allowed_origin(request)
    data = await _json(request)
    email = _email(data.get("email"))
    password = str(data.get("password") or "")
    if len(password) > 256:
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    row = account_store.get_user_by_email(email)
    salt = _stored_bytes(_field(row, "password_salt", None)) if row is not None else b"\0" * 16
    expected = _stored_bytes(_field(row, "password_hash", None)) if row is not None else b"\0" * 64
    if len(salt) != 16:
        salt = b"\0" * 16
    if len(expected) != 64:
        expected = b"\0" * 64
    supplied = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1, dklen=64)
    if row is None or not hmac.compare_digest(supplied, expected) or not _field(row, "password_hash", None):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    token = _issue_session(str(_field(row, "id")))
    _set_session_cookie(response, token)
    return {"user": _profile(row), "access_token": token}


@router.post("/google")
async def google_login(request: Request, response: Response) -> dict[str, Any]:
    _require_allowed_origin(request)
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=503, detail="El acceso con Google aún no está configurado.")
    data = await _json(request)
    credential = str(data.get("credential") or "").strip()
    if not credential or len(credential) > 12_000:
        raise HTTPException(status_code=400, detail="Google no devolvió una credencial válida.")
    try:
        claims = await asyncio.to_thread(
            id_token.verify_oauth2_token, credential, GoogleRequest(), GOOGLE_CLIENT_ID
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail="No se pudo verificar tu cuenta de Google.") from exc
    email = _email(claims.get("email"))
    if claims.get("email_verified") is not True:
        raise HTTPException(status_code=401, detail="Google no confirmó que el correo esté verificado.")
    name = str(claims.get("name") or email.split("@", 1)[0]).strip()[:80]
    avatar_url = str(claims.get("picture") or "").strip()
    row = account_store.get_user_by_email(email)
    if row is None:
        try:
            row = _new_user(email=email, name=name, provider="google", avatar_url=avatar_url)
        except HTTPException as exc:
            if exc.status_code != 409:
                raise
            row = account_store.get_user_by_email(email)
    else:
        row = account_store.update_google_user(str(_field(row, "id")), name, avatar_url)
    if row is None:
        raise HTTPException(status_code=500, detail="No se pudo completar el acceso con Google.")
    token = _issue_session(str(_field(row, "id")))
    _set_session_cookie(response, token)
    return {"user": _profile(row), "access_token": token}


@router.get("/me")
async def who_am_i(request: Request, response: Response) -> dict[str, Any]:
    user = _current_user(request)
    authorization = request.headers.get("authorization", "")
    bearer = authorization[7:].strip() if authorization.lower().startswith("bearer ") else ""
    token = bearer or request.cookies.get(COOKIE_NAME, "")
    if token:
        _set_session_cookie(response, token)
    return {"user": _profile(user)}


@router.post("/logout")
async def logout(request: Request, response: Response) -> dict[str, bool]:
    _require_allowed_origin(request)
    authorization = request.headers.get("authorization", "")
    bearer = authorization[7:].strip() if authorization.lower().startswith("bearer ") else ""
    token = bearer or request.cookies.get(COOKIE_NAME, "")
    if token:
        account_store.delete_session(hashlib.sha256(token.encode()).hexdigest())
    response.delete_cookie(COOKIE_NAME, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")
    return {"signed_out": True}


@router.post("/desktop/authorize")
async def authorize_desktop(request: Request) -> dict[str, str]:
    _require_allowed_origin(request)
    user = _current_user(request)
    data = await _json(request)
    challenge = str(data.get("code_challenge") or "")
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", challenge):
        raise HTTPException(status_code=400, detail="El código de la app no es válido.")
    code = secrets.token_urlsafe(32)
    account_store.issue_desktop_code(
        hashlib.sha256(code.encode()).hexdigest(),
        str(_field(user, "id")),
        challenge,
        int(time.time()) + 180,
    )
    return {"code": code}


@router.post("/desktop/exchange")
async def exchange_desktop(request: Request) -> dict[str, Any]:
    data = await _json(request)
    code = str(data.get("code") or "")
    verifier = str(data.get("code_verifier") or "")
    if not code or not re.fullmatch(r"[A-Za-z0-9_-]{43,128}", verifier):
        raise HTTPException(status_code=400, detail="El código de inicio en la app no es válido.")
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode("ascii")).digest()).rstrip(b"=").decode("ascii")
    code_hash = hashlib.sha256(code.encode()).hexdigest()
    user_id = account_store.consume_desktop_code(code_hash, challenge, int(time.time()))
    if user_id is None:
        raise HTTPException(status_code=401, detail="El acceso expiró o ya fue utilizado. Vuelve a intentarlo.")
    user = account_store.get_user_by_id(user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="No se encontró la cuenta para abrir la app.")
    return {"user": _profile(user)}

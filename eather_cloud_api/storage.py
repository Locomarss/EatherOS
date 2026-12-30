from __future__ import annotations

import os
import sqlite3
import time
from pathlib import Path
from typing import Any
import httpx
from fastapi import HTTPException


class DuplicateAccount(Exception):
    pass


class AccountStore:
    """Persistent Supabase storage in production and SQLite for local development."""

    def __init__(self) -> None:
        self.supabase_url = (
            os.getenv("SUPABASE_URL")
            or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
            or ""
        ).strip().rstrip("/")
        self.supabase_key = (
            os.getenv("SUPABASE_SERVICE_ROLE_KEY")
            or os.getenv("SUPABASE_SECRET_KEY")
            or ""
        ).strip()
        self.use_supabase = bool(self.supabase_url and self.supabase_key)
        self.database_path = Path(os.getenv(
            "EATHER_AUTH_DB", str(Path.home() / ".aether_os" / "accounts.sqlite3")
        )).expanduser()

    def _connect(self) -> sqlite3.Connection:
        self.database_path.parent.mkdir(parents=True, exist_ok=True)
        connection = sqlite3.connect(self.database_path, timeout=10)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys=ON")
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                provider TEXT NOT NULL,
                avatar_url TEXT NOT NULL DEFAULT '',
                password_salt BLOB,
                password_hash BLOB,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
            CREATE TABLE IF NOT EXISTS desktop_codes (
                code_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                code_challenge TEXT NOT NULL,
                expires_at INTEGER NOT NULL
            );
            """
        )
        return connection

    def _request(
        self,
        method: str,
        table: str,
        *,
        params: dict[str, str] | None = None,
        payload: dict[str, Any] | None = None,
    ) -> list[dict[str, Any]]:
        url = f"{self.supabase_url}/rest/v1/{table}"
        headers = {
            "apikey": self.supabase_key,
            "Authorization": f"Bearer {self.supabase_key}",
            "Accept": "application/json",
        }
        if payload is not None:
            headers["Content-Type"] = "application/json"
        if method.upper() in {"POST", "PATCH", "DELETE"}:
            headers["Prefer"] = "return=representation"
        try:
            response = httpx.request(
                method, url, params=params, json=payload, headers=headers, timeout=15.0
            )
        except httpx.HTTPError as exc:
            raise HTTPException(
                status_code=503,
                detail="El servicio de cuentas no está disponible. Inténtalo más tarde.",
            ) from exc
        if response.status_code == 409 or "23505" in response.text:
            raise DuplicateAccount
        if response.is_error:
            raise HTTPException(
                status_code=503,
                detail="No se pudo guardar o leer la cuenta. Inténtalo más tarde.",
            )
        if not response.content:
            return []
        try:
            rows = response.json()
        except ValueError as exc:
            raise HTTPException(
                status_code=503, detail="La base de cuentas devolvió una respuesta no válida."
            ) from exc
        return rows if isinstance(rows, list) else []

    def get_user_by_email(self, email: str) -> dict[str, Any] | sqlite3.Row | None:
        if self.use_supabase:
            rows = self._request("GET", "eather_users", params={
                "email": f"eq.{email}", "select": "*", "limit": "1",
            })
            return rows[0] if rows else None
        with self._connect() as connection:
            return connection.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()

    def get_user_by_id(self, user_id: str) -> dict[str, Any] | sqlite3.Row | None:
        if self.use_supabase:
            rows = self._request("GET", "eather_users", params={
                "id": f"eq.{user_id}", "select": "*", "limit": "1",
            })
            return rows[0] if rows else None
        with self._connect() as connection:
            return connection.execute("SELECT * FROM users WHERE id=?", (user_id,)).fetchone()

    def create_user(self, user: dict[str, Any]) -> dict[str, Any] | sqlite3.Row:
        if self.use_supabase:
            record = dict(user)
            for key in ("password_salt", "password_hash"):
                value = record.get(key)
                if isinstance(value, bytes):
                    record[key] = value.hex()
            rows = self._request("POST", "eather_users", payload=record)
            if not rows:
                raise HTTPException(status_code=503, detail="No se pudo crear la cuenta.")
            return rows[0]
        try:
            with self._connect() as connection:
                connection.execute(
                    "INSERT INTO users(id,email,name,provider,avatar_url,password_salt,password_hash,created_at) "
                    "VALUES(?,?,?,?,?,?,?,?)",
                    (
                        user["id"], user["email"], user["name"], user["provider"],
                        user.get("avatar_url", ""), user.get("password_salt"),
                        user.get("password_hash"), user["created_at"],
                    ),
                )
                row = connection.execute("SELECT * FROM users WHERE id=?", (user["id"],)).fetchone()
        except sqlite3.IntegrityError as exc:
            raise DuplicateAccount from exc
        if row is None:
            raise HTTPException(status_code=503, detail="No se pudo crear la cuenta.")
        return row

    def update_google_user(self, user_id: str, name: str, avatar_url: str) -> dict[str, Any] | sqlite3.Row | None:
        if self.use_supabase:
            self._request("PATCH", "eather_users", params={"id": f"eq.{user_id}"}, payload={
                "name": name, "avatar_url": avatar_url, "provider": "google",
            })
            return self.get_user_by_id(user_id)
        with self._connect() as connection:
            connection.execute(
                "UPDATE users SET name=?, avatar_url=?, provider='google' WHERE id=?",
                (name, avatar_url, user_id),
            )
        return self.get_user_by_id(user_id)

    def issue_session(self, token_hash: str, user_id: str, expires_at: int) -> None:
        if self.use_supabase:
            self._request("POST", "eather_sessions", payload={
                "token_hash": token_hash, "user_id": user_id, "expires_at": expires_at,
            })
            return
        with self._connect() as connection:
            connection.execute(
                "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
                (token_hash, user_id, expires_at),
            )

    def current_user(self, token_hash: str, now: int) -> dict[str, Any] | sqlite3.Row | None:
        if self.use_supabase:
            rows = self._request("GET", "eather_sessions", params={
                "token_hash": f"eq.{token_hash}", "expires_at": f"gt.{now}",
                "select": "user_id", "limit": "1",
            })
            return self.get_user_by_id(str(rows[0]["user_id"])) if rows else None
        with self._connect() as connection:
            return connection.execute(
                "SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id "
                "WHERE sessions.token_hash=? AND sessions.expires_at>?",
                (token_hash, now),
            ).fetchone()

    def delete_session(self, token_hash: str) -> None:
        if self.use_supabase:
            self._request("DELETE", "eather_sessions", params={"token_hash": f"eq.{token_hash}"})
            return
        with self._connect() as connection:
            connection.execute("DELETE FROM sessions WHERE token_hash=?", (token_hash,))

    def issue_desktop_code(self, code_hash: str, user_id: str, challenge: str, expires_at: int) -> None:
        now = int(time.time())
        if self.use_supabase:
            self._request("DELETE", "eather_desktop_codes", params={"expires_at": f"lte.{now}"})
            self._request("POST", "eather_desktop_codes", payload={
                "code_hash": code_hash, "user_id": user_id,
                "code_challenge": challenge, "expires_at": expires_at,
            })
            return
        with self._connect() as connection:
            connection.execute("DELETE FROM desktop_codes WHERE expires_at<=?", (now,))
            connection.execute(
                "INSERT INTO desktop_codes(code_hash,user_id,code_challenge,expires_at) VALUES(?,?,?,?)",
                (code_hash, user_id, challenge, expires_at),
            )

    def consume_desktop_code(
        self, code_hash: str, challenge: str, now: int
    ) -> str | None:
        if self.use_supabase:
            rows = self._request("DELETE", "eather_desktop_codes", params={
                "code_hash": f"eq.{code_hash}",
                "code_challenge": f"eq.{challenge}",
                "expires_at": f"gt.{now}",
                "select": "user_id",
            })
            return str(rows[0]["user_id"]) if rows else None
        with self._connect() as connection:
            connection.execute("BEGIN IMMEDIATE")
            row = connection.execute(
                "SELECT user_id,code_challenge FROM desktop_codes WHERE code_hash=? AND expires_at>?",
                (code_hash, now),
            ).fetchone()
            if row is None or row["code_challenge"] != challenge:
                connection.rollback()
                return None
            connection.execute("DELETE FROM desktop_codes WHERE code_hash=?", (code_hash,))
            return str(row["user_id"])


account_store = AccountStore()

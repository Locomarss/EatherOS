from __future__ import annotations

import json
import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

try:
    from .auth import ALLOWED_ORIGINS, router as auth_router
except ImportError:  # uvicorn main:app from this directory
    from auth import ALLOWED_ORIGINS, router as auth_router


OPENAI_API_URL = os.getenv("OPENAI_API_URL", "https://api.openai.com/v1/chat/completions")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
DEFAULT_MODEL = os.getenv("EATHER_CLOUD_MODEL", "gpt-4.1-mini")


app = FastAPI(title="EatherOS Cloud API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(ALLOWED_ORIGINS),
    allow_credentials=False,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type", "Authorization"],
)
app.include_router(auth_router)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/v1/chat/completions")
async def chat_completions(request: Request) -> dict[str, Any]:
    if not OPENAI_API_KEY:
        raise HTTPException(status_code=500, detail="OPENAI_API_KEY is not configured on the server.")

    incoming = await request.json()
    messages = incoming.get("messages")
    if not isinstance(messages, list):
        raise HTTPException(status_code=400, detail="messages must be a list.")

    payload = {
        "model": incoming.get("model") or DEFAULT_MODEL,
        "messages": messages,
        "temperature": incoming.get("temperature", 0.2),
        "max_tokens": incoming.get("max_tokens", 650),
        "response_format": incoming.get("response_format", {"type": "json_object"}),
    }
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=300.0) as client:
            response = await client.post(OPENAI_API_URL, headers=headers, json=payload)
            response.raise_for_status()
            data = response.json()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=exc.response.status_code, detail=exc.response.text[:1000]) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return _normalize_response(data)


def _normalize_response(data: dict[str, Any]) -> dict[str, Any]:
    choices = data.get("choices")
    if not isinstance(choices, list) or not choices:
        return data

    first = choices[0]
    if not isinstance(first, dict):
        return data
    message = first.get("message")
    if not isinstance(message, dict):
        return data
    content = str(message.get("content") or "").strip()
    if not content:
        return data

    try:
        decoded = json.loads(content)
    except json.JSONDecodeError:
        return data
    if isinstance(decoded, dict) and ("estado_ui" in decoded or "respuesta" in decoded):
        return decoded
    return data

from datetime import datetime, timedelta, timezone
from secrets import token_hex
import httpx
import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from .models import Login, Registration, Session, User, Message

router = APIRouter(prefix="/api/auth", tags=["Аккаунт"])
accounts = "http://127.0.0.1:3000/api/auth"
secret = token_hex(32)
bearer = HTTPBearer(auto_error=False)


def request_account(method, path, body=None, token=None):
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    try:
        response = httpx.request(method, accounts + path, json=body, headers=headers,
                                 timeout=5, trust_env=False)
    except httpx.RequestError:
        raise HTTPException(503, "Сервер аккаунтов недоступен")
    data = response.json()
    if response.is_error:
        raise HTTPException(response.status_code, data["error"])
    return data


@router.post("/register", response_model=User, status_code=201)
def register(form: Registration):
    return request_account("POST", "/register", form.model_dump())


@router.post("/login", response_model=Session)
def login(form: Login):
    data = request_account("POST", "/login", form.model_dump())
    payload = {
        "sub": str(data["user"]["id"]),
        "sid": data["token"],
        "exp": datetime.now(timezone.utc) + timedelta(days=1)
    }
    return {"user": data["user"], "token": jwt.encode(payload, secret, algorithm="HS256")}


def session_id(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not credentials:
        raise HTTPException(401, "Войдите в аккаунт")
    try:
        payload = jwt.decode(credentials.credentials, secret, algorithms=["HS256"],
                             options={"require": ["sub", "exp", "sid"]})
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Сеанс завершён. Войдите снова")
    return payload["sid"]


@router.get("/me", response_model=User)
def current_user(token: str = Depends(session_id)):
    return User(**request_account("GET", "/me", token=token))


@router.post("/logout", response_model=Message)
def logout(token: str = Depends(session_id)):
    return request_account("POST", "/logout", token=token)

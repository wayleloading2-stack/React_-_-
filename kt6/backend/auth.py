import sqlite3
from contextlib import closing
from datetime import datetime, timedelta, timezone
from secrets import token_hex

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from database import connect
from models import Login, Registration, Session, User, Message

router = APIRouter(prefix="/api/auth", tags=["Аккаунт"])
secret = token_hex(32)
bearer = HTTPBearer(auto_error=False)
revoked = set()


@router.post("/register", response_model=User, status_code=201)
def register(form: Registration):
    password_hash = bcrypt.hashpw(form.password.encode(), bcrypt.gensalt(10)).decode()
    with closing(connect()) as db, db:
        db.execute("BEGIN IMMEDIATE")
        first = db.execute("SELECT id FROM users LIMIT 1").fetchone()
        role = "user" if first else "admin"
        try:
            result = db.execute("""
                INSERT INTO users (name, email, passwordHash, role) VALUES (?, ?, ?, ?)
            """, (form.name, form.email, password_hash, role))
        except sqlite3.IntegrityError:
            raise HTTPException(409, "Эта почта уже зарегистрирована")
        return User(id=result.lastrowid, name=form.name, email=form.email, role=role)


@router.post("/login", response_model=Session)
def login(form: Login):
    with closing(connect()) as db:
        row = db.execute("SELECT * FROM users WHERE email = ?", (form.email,)).fetchone()
    if not row or not bcrypt.checkpw(form.password.encode(), row["passwordHash"].encode()):
        raise HTTPException(401, "Неверная почта или пароль")
    payload = {
        "sub": str(row["id"]),
        "jti": token_hex(16),
        "exp": datetime.now(timezone.utc) + timedelta(days=1)
    }
    token = jwt.encode(payload, secret, algorithm="HS256")
    return Session(user=User(**dict(row)), token=token)


def check_token(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not credentials:
        raise HTTPException(401, "Войдите в аккаунт")
    try:
        payload = jwt.decode(credentials.credentials, secret, algorithms=["HS256"],
                             options={"require": ["sub", "exp", "jti"]})
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Сеанс завершён. Войдите снова")
    if payload["jti"] in revoked:
        raise HTTPException(401, "Вы уже вышли из аккаунта")
    return payload


@router.get("/me", response_model=User)
def current_user(payload: dict = Depends(check_token)):
    with closing(connect()) as db:
        row = db.execute("SELECT * FROM users WHERE id = ?", (payload["sub"],)).fetchone()
    if not row:
        raise HTTPException(401, "Войдите в аккаунт")
    return User(**dict(row))


@router.post("/logout", response_model=Message)
def logout(payload: dict = Depends(check_token)):
    revoked.add(payload["jti"])
    return Message(message="Вы вышли из аккаунта")

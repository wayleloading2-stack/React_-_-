import re
from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, field_validator


class Login(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=72)

    @field_validator("email")
    @classmethod
    def clean_email(cls, value):
        email = value.strip().lower()
        if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
            raise ValueError("Введите адрес электронной почты")
        return email

    @field_validator("password")
    @classmethod
    def check_length(cls, value):
        if len(value.encode()) > 72:
            raise ValueError("Пароль длиннее 72 байт")
        return value


class Registration(Login):
    name: str = Field(min_length=1, max_length=80)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value):
        if not value.strip():
            raise ValueError("Введите имя")
        return value.strip()


class User(BaseModel):
    id: int
    name: str
    email: str
    role: Literal["admin", "user"]


class Session(BaseModel):
    user: User
    token: str


class Message(BaseModel):
    message: str


class Hotel(BaseModel):
    id: int
    title: str
    city: str
    kind: str
    price: int
    capacity: int
    description: str
    images: list[str]


class BookingForm(BaseModel):
    hotelId: int = Field(gt=0, le=2147483647)
    checkIn: date
    checkOut: date
    guests: int = Field(ge=1, le=6)


class Booking(BookingForm):
    id: int
    total: int
    hotel: Hotel

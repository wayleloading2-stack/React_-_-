from datetime import date
from typing import Literal
from pydantic import BaseModel, Field


class Login(BaseModel):
    email: str
    password: str = Field(min_length=8, max_length=72)


class Registration(Login):
    name: str = Field(min_length=1, max_length=80)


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

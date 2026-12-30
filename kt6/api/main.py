import json
import sqlite3
from contextlib import closing
from datetime import date
from pathlib import Path
from fastapi import FastAPI, Depends, HTTPException, Query
from .auth import current_user, router
from .models import Booking, BookingForm, Hotel, Message, User

app = FastAPI(title="LankaStay")
app.include_router(router)
database = Path(__file__).resolve().parents[1] / "server" / "catalog.db"


def connect():
    db = sqlite3.connect(database)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def read_hotel(row):
    data = dict(row)
    data["images"] = json.loads(data["images"])
    return Hotel(**data)


def find_hotel(db, hotel_id):
    row = db.execute("SELECT * FROM hotels WHERE id = ?", (hotel_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Отель не найден")
    return read_hotel(row)


def validate_dates(start, end):
    if start < date.today():
        raise HTTPException(400, "Дата заезда уже прошла")
    if not 1 <= (end - start).days <= 30:
        raise HTTPException(400, "Выберите от 1 до 30 ночей")


def busy_hotels(db, start, end):
    rows = db.execute("""
        SELECT hotelId FROM bookings WHERE checkIn < ? AND checkOut > ?
    """, (end.isoformat(), start.isoformat()))
    return {row["hotelId"] for row in rows}


@app.get("/api/hotels", response_model=list[Hotel])
def hotels(city: str = "", guests: int = Query(1, ge=1, le=6),
           checkIn: date | None = None, checkOut: date | None = None):
    with closing(connect()) as db:
        busy = set()
        if checkIn or checkOut:
            if not checkIn or not checkOut:
                raise HTTPException(400, "Укажите обе даты")
            validate_dates(checkIn, checkOut)
            busy = busy_hotels(db, checkIn, checkOut)
        rows = db.execute("SELECT * FROM hotels WHERE capacity >= ? ORDER BY id", (guests,))
        return [read_hotel(row) for row in rows if row["id"] not in busy
                and (not city or row["city"] == city)]


@app.get("/api/hotels/{hotel_id}", response_model=Hotel)
def hotel(hotel_id: int):
    if not 1 <= hotel_id <= 2147483647:
        raise HTTPException(404, "Отель не найден")
    with closing(connect()) as db:
        return find_hotel(db, hotel_id)


@app.get("/api/bookings", response_model=list[Booking])
def bookings(user: User = Depends(current_user)):
    with closing(connect()) as db:
        rows = db.execute("SELECT * FROM bookings WHERE userId = ? ORDER BY id DESC", (user.id,))
        return [Booking(**dict(row), hotel=find_hotel(db, row["hotelId"])) for row in rows]


@app.post("/api/bookings", response_model=Booking, status_code=201)
def create_booking(form: BookingForm, user: User = Depends(current_user)):
    validate_dates(form.checkIn, form.checkOut)
    with closing(connect()) as db, db:
        db.execute("BEGIN IMMEDIATE")
        hotel = find_hotel(db, form.hotelId)
        if form.guests > hotel.capacity:
            raise HTTPException(400, "Не хватает мест для всех гостей")
        if hotel.id in busy_hotels(db, form.checkIn, form.checkOut):
            raise HTTPException(409, "Номер занят. Выберите другие даты")
        total = hotel.price * (form.checkOut - form.checkIn).days
        result = db.execute("""
            INSERT INTO bookings (userId, hotelId, checkIn, checkOut, guests, total)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (user.id, hotel.id, form.checkIn.isoformat(), form.checkOut.isoformat(),
              form.guests, total))
        return Booking(id=result.lastrowid, **form.model_dump(), total=total, hotel=hotel)


@app.delete("/api/bookings/{booking_id}", response_model=Message)
def cancel(booking_id: int, user: User = Depends(current_user)):
    with closing(connect()) as db, db:
        result = db.execute("DELETE FROM bookings WHERE id = ? AND userId = ?",
                            (str(booking_id), user.id))
        if not result.rowcount:
            raise HTTPException(404, "Бронь не найдена")
        return {"message": "Бронирование отменено"}

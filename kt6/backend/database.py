import json
import sqlite3
from contextlib import closing
from pathlib import Path

folder = Path(__file__).resolve().parent


def connect():
    db = sqlite3.connect(folder / "catalog.db")
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys = ON")
    return db


def init_db():
    hotels = json.loads((folder / "hotels.json").read_text(encoding="utf-8"))
    with closing(connect()) as db, db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                passwordHash TEXT NOT NULL,
                role TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS hotels (
                id INTEGER PRIMARY KEY,
                title TEXT NOT NULL,
                city TEXT NOT NULL,
                kind TEXT NOT NULL,
                price INTEGER NOT NULL,
                capacity INTEGER NOT NULL,
                description TEXT NOT NULL,
                images TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId INTEGER NOT NULL REFERENCES users(id),
                hotelId INTEGER NOT NULL REFERENCES hotels(id),
                checkIn TEXT NOT NULL,
                checkOut TEXT NOT NULL,
                guests INTEGER NOT NULL,
                total INTEGER NOT NULL
            );
        """)
        for hotel in hotels:
            hotel["images"] = json.dumps(hotel["images"])
            db.execute("""
                INSERT INTO hotels (id, title, city, kind, price, capacity, description, images)
                VALUES (:id, :title, :city, :kind, :price, :capacity, :description, :images)
                ON CONFLICT(id) DO UPDATE SET
                    title = excluded.title, city = excluded.city, kind = excluded.kind,
                    price = excluded.price, capacity = excluded.capacity,
                    description = excluded.description, images = excluded.images
            """, hotel)

const { DatabaseSync } = require('node:sqlite')
const path = require('node:path')

const db = new DatabaseSync(path.join(__dirname, 'catalog.db'))

db.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    role TEXT NOT NULL
  );
`)

db.exec(`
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
`)

const saveHotel = db.prepare(`
  INSERT INTO hotels (id, title, city, kind, price, capacity, description, images)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    title = excluded.title, city = excluded.city, kind = excluded.kind,
    price = excluded.price, capacity = excluded.capacity,
    description = excluded.description, images = excluded.images
`)

for (const h of require('../api/hotels.json')) {
  saveHotel.run(h.id, h.title, h.city, h.kind, h.price, h.capacity, h.description, JSON.stringify(h.images))
}

module.exports = db

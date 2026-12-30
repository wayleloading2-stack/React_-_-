const express = require('express')
const bcrypt = require('bcryptjs')
const { randomBytes } = require('node:crypto')
const { z } = require('zod')
const db = require('./db')

const router = express.Router()
const sessions = new Map()
const oneDay = 24 * 60 * 60 * 1000

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Введите правильный адрес почты')),
  password: z.string().min(8, 'Введите минимум 8 символов').refine(p => !bcrypt.truncates(p),
    'Пароль длиннее 72 байт')
})

const registerSchema = loginSchema.extend({
  name: z.string().trim().min(1, 'Введите имя').max(80, 'Максимум 80 символов')
})

router.post('/register', async (req, res) => {
  const { name, email, password } = registerSchema.parse(req.body)
  const hash = await bcrypt.hash(password, 10)
  const firstUser = db.prepare('SELECT id FROM users LIMIT 1').get()
  const role = firstUser ? 'user' : 'admin'

  const user = db.prepare(`
    INSERT INTO users (name, email, passwordHash, role)
    VALUES (?, ?, ?, ?)
    RETURNING id, name, email, role
  `).get(name, email, hash, role)

  res.status(201).json(user)
})

router.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body)
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email)

  const valid = row && await bcrypt.compare(password, row.passwordHash)
  if (!valid) {
    return res.status(401).json({ error: 'Неверная почта или пароль' })
  }

  const user = { id: row.id, name: row.name, email, role: row.role }
  const token = randomBytes(32).toString('hex')
  sessions.set(token, user)
  setTimeout(() => sessions.delete(token), oneDay).unref()
  res.json({ token, user })
})

function auth(req, res, next) {
  const header = req.get('Authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  const user = sessions.get(token)

  if (!user) {
    return res.status(401).json({ error: 'Сначала войдите в аккаунт' })
  }

  req.user = user
  req.token = token
  next()
}

router.get('/me', auth, (req, res) => {
  res.json(req.user)
})

router.post('/logout', auth, (req, res) => {
  sessions.delete(req.token)
  res.json({ message: 'Вы вышли из аккаунта' })
})

module.exports = router

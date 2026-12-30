const express = require('express')
const { z } = require('zod')
const auth = require('./auth')

const app = express()
const port = 3000

z.config(z.locales.ru())
app.use(express.json())

app.use('/api/auth', auth)

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' })
})

app.use((err, req, res, next) => {
  if (err instanceof z.ZodError) {
    const issue = err.issues[0]
    const fields = { email: 'Почта', name: 'Имя', password: 'Пароль' }
    const field = fields[issue.path[0]] || 'Данные'
    return res.status(400).json({ error: field + ' — ' + issue.message })
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Проверьте синтаксис JSON' })
  }
  if (err.status === 413) {
    return res.status(413).json({ error: 'Слишком большой запрос' })
  }
  if (err.errcode === 2067) {
    return res.status(409).json({ error: 'Эта почта уже зарегистрирована' })
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Проверьте адрес и формат запроса' })
  }
  console.error(err)
  res.status(500).json({ error: 'Ошибка сервера' })
})

app.listen(port, '127.0.0.1', () => {
  console.log(`Сервер аккаунтов запущен на http://127.0.0.1:${port}`)
})

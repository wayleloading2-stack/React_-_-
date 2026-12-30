import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { login, register } from '../api'
import { useAction } from '../requests'
import { useAccount } from '../store'
import { Logo } from '../components/Layout'
import type { User, Session } from '../types'
import ui from '../App.module.css'
import s from './Auth.module.css'

interface AuthLocation {
  from?: string
  email?: string
}

interface AuthProps {
  registerMode?: boolean
}

export default function Auth({ registerMode = false }: AuthProps) {
  const navigate = useNavigate()
  const previous: AuthLocation | null = useLocation().state
  const { user, setUser } = useAccount()
  const target = previous?.from
  const from = typeof target === 'string' && /^\/(booking\/\d+|bookings)(\?|$)/.test(target) ? target : '/'
  const [name, setName] = useState('')
  const [email, setEmail] = useState<string>(previous?.email || '')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [warning, setWarning] = useState('')
  const signup = useAction<User>()
  const signin = useAction<Session>()
  const state = registerMode ? signup.state : signin.state
  const loading = state.status === 'loading'

  if (user) return <Navigate to={from} replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (registerMode && !name.trim()) return setWarning('Укажите имя')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setWarning('Введите почту в формате name@example.com')
    if (password.length < 8) return setWarning('Пароль должен содержать минимум 8 символов')
    if (new TextEncoder().encode(password).length > 72) return setWarning('Пароль слишком длинный. Сократите его до 72 байт.')
    setWarning('')
    if (registerMode) {
      const account = await signup.run(() => register({ name, email, password }))
      if (account) navigate('/login', { state: { email: account.email, from }, replace: true })
    } else {
      const session = await signin.run(() => login({ email, password }))
      if (session) {
        localStorage.setItem('token', session.token)
        setUser(session.user)
      }
    }
  }

  return (
    <main className={s.auth}>
      <div className={s.cover}><div><Logo /></div></div>
      <form className={s.form} onSubmit={submit} noValidate>
        <h1>{registerMode ? 'Создать аккаунт' : 'Вход в аккаунт'}</h1>
        {!registerMode && previous?.email && <p role="status">Аккаунт создан. Введите пароль для входа.</p>}
        {registerMode &&
          <label>Имя
            <input autoComplete="name" value={name} onChange={e => setName(e.target.value)}
              placeholder="Ваше имя" maxLength={80} required />
          </label>}
        <label>Электронная почта
          <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="name@example.com" required />
        </label>
        <label htmlFor="password">Пароль</label>
        <div className={s.password}>
          <input id="password" type={visible ? 'text' : 'password'} required minLength={8}
            autoComplete={registerMode ? 'new-password' : 'current-password'}
            value={password} onChange={e => setPassword(e.target.value)} placeholder="Минимум 8 символов" />
          <button type="button" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
        {warning && <p role="alert" className={ui.error}>{warning}</p>}
        {!warning && state.status === 'error' && <p role="alert" className={ui.error}>{state.error}</p>}
        <button type="submit" className={ui.button} disabled={loading}>
          {loading ? 'Отправляем…' : registerMode ? 'Зарегистрироваться' : 'Войти'}
        </button>
        <Link className={ui.link} to={registerMode ? '/login' : '/register'} state={{ from }}>
          {registerMode ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}
        </Link>
        <Link to="/">На главную</Link>
      </form>
    </main>
  )
}

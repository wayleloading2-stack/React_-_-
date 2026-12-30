import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { clearSession, logout } from '../api'
import { useAction } from '../requests'
import { useAccount } from '../store'
import type { Message } from '../types'
import s from '../App.module.css'

export function Logo() {
  return <Link to="/" className={s.logo}><span>Lanka</span>Stay.</Link>
}

export default function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const user = useAccount(state => state.user)
  const exit = useAction<Message>()
  const compact = pathname.startsWith('/booking/')

  const logoutError = exit.state.status === 'error' && !user && (
    <p className={s.error} role="alert">Токен удалён на этом устройстве. {exit.state.error}</p>
  )

  if (pathname === '/login' || pathname === '/register') {
    return <>{logoutError}<Outlet /></>
  }

  async function signOut() {
    await exit.run(logout)
    clearSession()
    navigate('/', { replace: true })
  }

  return (
    <>
      <header className={s.header} onClick={() => setOpen(false)}>
        <div className={s.container + ' ' + s.bar}>
          <Logo />
          {!compact && <>
            <nav className={open ? s.open : ''} aria-label="Меню">
              <NavLink to="/">Главная</NavLink>
              <NavLink to="/hotels">Отели</NavLink>
              <NavLink to="/favorites">Избранное</NavLink>
              <NavLink to="/bookings">Мои брони</NavLink>
              <NavLink to="/about">О сервисе</NavLink>
            </nav>
            {user ? (
              <button onClick={signOut} className={s.button} disabled={exit.state.status === 'loading'}>
                <LogOut size={17} />{exit.state.status === 'loading' ? 'Выходим…' : 'Выйти'}
              </button>
            ) : <Link className={s.button} to="/login">Войти</Link>}
            <button className={s.menu} aria-label="Меню" aria-expanded={open}
              onClick={event => { event.stopPropagation(); setOpen(!open) }}>
              {open ? <X /> : <Menu />}
            </button>
          </>}
        </div>
      </header>
      {logoutError}
      <main onClick={() => setOpen(false)}><Outlet /></main>
      {!compact &&
        <footer className={s.footer}>
          <div className={s.container}>
            <div>
              <Logo />
              <p>Отели, виллы и коттеджи<br />для отдыха на Шри-Ланке.</p>
            </div>
            <div>
              <h3>{user ? 'Планы на отпуск' : 'Планируете поездку?'}</h3>
              <Link to={user ? '/bookings' : '/register'} className={s.button}>
                {user ? 'Мои брони' : 'Создать аккаунт'}
              </Link>
            </div>
          </div>
          <small>© LankaStay · Дизайн Salman Faris · Учебный проект</small>
        </footer>}
    </>
  )
}

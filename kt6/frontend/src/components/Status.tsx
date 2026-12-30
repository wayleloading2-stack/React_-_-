import { Link } from 'react-router-dom'
import s from '../App.module.css'

interface StatusProps {
  error?: string
  retry?: () => void
}

export function Status({ error, retry }: StatusProps) {
  if (!error) return <p className={s.center} role="status">Загружаем данные…</p>
  return (
    <div className={s.center} role="alert">
      <h2>{error}</h2>
      {retry && <button className={s.button} onClick={retry}>Повторить</button>}
      <Link to="/">На главную</Link>
    </div>
  )
}

export function NotFound() {
  return (
    <section className={s.center}>
      <h1>404</h1>
      <p>Такой страницы нет. Возможно, в адресе опечатка.</p>
      <Link to="/" className={s.button}>На главную</Link>
    </section>
  )
}

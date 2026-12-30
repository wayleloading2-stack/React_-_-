import { useState, useRef } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, ChevronDown, MapPinPlus, Users } from 'lucide-react'
import { today, addDays, formatDate, dateError, readDate } from '../dates'
import s from './Search.module.css'
import ui from '../App.module.css'

interface SearchProps {
  cities: string[]
}

export default function Search({ cities }: SearchProps) {
  const navigate = useNavigate()
  const dateButton = useRef<HTMLButtonElement>(null)
  const [params] = useSearchParams()
  const [city, setCity] = useState(params.get('city') || '')
  const [guests, setGuests] = useState(params.get('guests') || '2')
  const [start, setStart] = useState(readDate(params.get('checkIn')))
  const [end, setEnd] = useState(readDate(params.get('checkOut')))
  const [open, setOpen] = useState(false)
  const error = start || end ? dateError(start, end) : ''

  function submit(e: FormEvent) {
    e.preventDefault()
    if (error) {
      dateButton.current?.focus()
      setOpen(true)
      return
    }
    const query = new URLSearchParams({ guests })
    if (city) query.set('city', city)
    if (start && end) {
      query.set('checkIn', start)
      query.set('checkOut', end)
    }
    setOpen(false)
    navigate('/hotels?' + query)
  }

  return (
    <form className={s.search} onSubmit={submit} noValidate>
      <div className={s.date} onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
        <button ref={dateButton} type="button" className={s.field} onClick={() => setOpen(!open)} aria-expanded={open}>
          <CalendarDays size={23} />
          {start && end && !error ? formatDate(start) + ' – ' + formatDate(end) : 'Даты поездки'}
        </button>
        {open && <div className={s.picker}>
          <label>Заезд
            <input type="date" min={today()} value={start}
              onChange={e => {
                const value = e.target.value
                setStart(value)
                if (value && (!end || end <= value)) setEnd(addDays(value, 2))
              }} />
          </label>
          <label>Выезд
            <input type="date" min={start ? addDays(start, 1) : today()} value={end}
              onChange={e => setEnd(e.target.value)} />
          </label>
          {error && <p role="alert" className={ui.error}>{error}</p>}
          <div>
            <button type="button" onClick={() => { setStart(''); setEnd('') }}>Сбросить</button>
            <button type="button" className={ui.link} disabled={Boolean(error)} onClick={() => setOpen(false)}>Готово</button>
          </div>
        </div>}
      </div>
      <label className={s.field}>
        <Users size={23} />
        <select aria-label="Гости" value={guests} onChange={e => setGuests(e.target.value)}>
          {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'гость' : n < 5 ? 'гостя' : 'гостей'}</option>)}
        </select>
        <ChevronDown size={18} />
      </label>
      <label className={s.field}>
        <MapPinPlus size={23} />
        <select aria-label="Город" value={city} onChange={e => setCity(e.target.value)}>
          <option value="">Все города</option>
          {cities.map(name => <option key={name}>{name}</option>)}
        </select>
        <ChevronDown size={18} />
      </label>
      <button className={ui.button} type="submit">Найти</button>
    </form>
  )
}

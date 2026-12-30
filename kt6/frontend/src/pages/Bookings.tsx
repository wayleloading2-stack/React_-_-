import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import { useAccount } from '../store'
import { cancelBooking } from '../api'
import { Status } from '../components/Status'
import { formatDate, nights } from '../dates'
import { useAction, useQuery } from '../requests'
import type { Booking, Message } from '../types'
import ui from '../App.module.css'
import s from './Booking.module.css'

export default function Bookings() {
  const { state, reload } = useQuery<Booking[]>('/bookings')
  const user = useAccount(state => state.user)
  const cancel = useAction<Message>()
  const [selected, select] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [attempt, setAttempt] = useState<number | null>(null)
  const busy = cancel.state.status === 'loading'

  async function remove(id: number) {
    setAttempt(id)
    const result = await cancel.run(() => cancelBooking(id))
    if (result) {
      select(null)
      setSearch('')
      reload()
    }
  }

  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  if (state.status !== 'data') return <Status />

  const list = state.data.filter(({ hotel }) =>
    (hotel.title + ' ' + hotel.city).toLowerCase().includes(search.trim().toLowerCase())
  )

  return (
    <section className={s.dashboard}>
      <div className={ui.container}>
        <div className={s.row}>
          <div><h1>Мои бронирования</h1><p className={s.profile}>{user?.name} · {user?.email}</p></div>
          <Link className={ui.button} to="/hotels">Выбрать отель</Link>
        </div>
        {!selected && cancel.state.status === 'data' && <p role="status">{cancel.state.data.message}</p>}
        {state.data.length === 0 ?
          <div className={s.empty}>
            <h2>Пока нет бронирований</h2>
            <p>Выберите отель и даты поездки. После подтверждения бронь появится здесь.</p>
          </div> :
          <>
            <label className={s.search}>
              <Search size={20} />
              <input type="search" aria-label="Поиск по отелю или городу" placeholder="Поиск по отелю или городу"
                value={search} disabled={busy} onChange={event => setSearch(event.target.value)} />
            </label>
            <div className={s.list}>
              {!list.length && <p>По вашему запросу ничего не найдено.</p>}
              {list.map(item => (
                <article className={s.card} key={item.id}>
                  <Link className={s.photo} to={'/hotels/' + item.hotelId}>
                    <img src={item.hotel.images[0]} alt="" />
                    <h2>{item.hotel.title}</h2>
                    <span>{item.hotel.city}, Шри-Ланка</span>
                  </Link>
                  <span>Бронь № {item.id}</span>
                  <strong>{formatDate(item.checkIn)} {item.checkIn.slice(0, 4)} — {formatDate(item.checkOut)} {item.checkOut.slice(0, 4)}</strong>
                  <p>Ночей {nights(item.checkIn, item.checkOut)} · Гостей {item.guests}</p>
                  <p>К оплате <strong>${item.total}</strong></p>
                  {selected === item.id ?
                    <>
                      <p>Отменить бронирование?</p>
                      <div className={s.row}>
                        <button className={s.cancel} disabled={busy} onClick={() => remove(item.id)}>
                          {busy ? 'Отменяем…' : 'Да, отменить'}
                        </button>
                        <button className={ui.link} disabled={busy} onClick={() => select(null)}>Оставить</button>
                      </div>
                      {attempt === item.id && cancel.state.status === 'error' && <p className={ui.error} role="alert">{cancel.state.error}</p>}
                    </> :
                    <button className={s.cancel} disabled={busy} onClick={() => select(item.id)}>
                      <Trash2 size={16} /> Отменить бронь
                    </button>
                  }
                </article>
              ))}
            </div>
          </>
        }
      </div>
    </section>
  )
}

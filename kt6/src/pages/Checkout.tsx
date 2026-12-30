import { useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Check, Minus, Plus } from 'lucide-react'
import { book } from '../api'
import { addDays, dateError, formatDate, nights, readDate, today } from '../dates'
import { useAction, useQuery } from '../requests'
import type { Booking, Hotel } from '../types'
import { NotFound, Status } from '../components/Status'
import ui from '../App.module.css'
import s from './Booking.module.css'

export default function Checkout() {
  const { id } = useParams<{ id: string }>()
  const { search } = useLocation()
  if (!id || !/^[1-9]\d*$/.test(id)) return <NotFound />
  return <HotelBooking key={id + search} id={id} />
}

interface HotelBookingProps {
  id: string
}

function HotelBooking({ id }: HotelBookingProps) {
  const { state, reload } = useQuery<Hotel>('/hotels/' + id)
  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  if (state.status !== 'data') return <Status />
  return <BookingSteps hotel={state.data} />
}

interface BookingStepsProps {
  hotel: Hotel
}

function BookingSteps({ hotel }: BookingStepsProps) {
  const [params] = useSearchParams()
  const [start, setStart] = useState(() => readDate(params.get('checkIn'), addDays(today(), 1)))
  const [end, setEnd] = useState(() => readDate(params.get('checkOut'), addDays(start, 2)))
  const [guests, setGuests] = useState(Number(params.get('guests')) || 2)
  const [step, setStep] = useState(1)
  const [showError, setShowError] = useState(false)
  const { state, run } = useAction<Booking>()
  const loading = state.status === 'loading'
  const days = nights(start, end)
  const total = days * hotel.price
  const validGuests = Number.isInteger(guests) && guests >= 1 && guests <= hotel.capacity
  const error = dateError(start, end) || (!validGuests && 'Уточните число гостей')
  const titles = ['Детали бронирования', 'Подтверждение', 'Бронь подтверждена']

  function changeStart(value: string) {
    setStart(value)
    if (value && value >= end) setEnd(addDays(value, 2))
  }

  function goTo(next: number) {
    setStep(next)
    window.scrollTo(0, 0)
  }

  async function confirm() {
    const data = await run(() => book({ hotelId: hotel.id, checkIn: start, checkOut: end, guests }))
    setShowError(!data)
    goTo(data ? 3 : 1)
  }

  return (
    <section className={ui.container + ' ' + s.checkout}>
      <div className={s.steps} aria-label={'Шаг ' + step + ' из 3'}>
        {[1, 2, 3].map(number => (
          <span key={number} className={number <= step ? s.done : ''}>
            {number <= step ? <Check size={26} strokeWidth={3} /> : number}
          </span>
        ))}
      </div>
      <h1>{titles[step - 1]}</h1>
      {step === 1 && <>
        <p>Выберите даты и число гостей</p>
        <div className={s.columns}>
          <div className={s.preview}>
            <img src={hotel.images[0]} alt={hotel.title} />
            <div className={s.row}>
              <h2>{hotel.title}</h2>
              <span>{hotel.city}, Шри-Ланка</span>
            </div>
          </div>
          <div className={s.options} onChange={() => setShowError(false)}>
            <div className={s.row}>
              <label>Заезд
                <input type="date" min={today()} value={start}
                  onChange={event => changeStart(event.target.value)} />
              </label>
              <label>Выезд
                <input type="date" min={start || today()} value={end}
                  onChange={event => setEnd(event.target.value)} />
              </label>
            </div>
            <div className={s.row}>
              <div>
                Количество ночей
                <div className={s.counter} onClick={() => setShowError(false)}>
                  <button disabled={!start || !(days > 1)} aria-label="На ночь меньше"
                    onClick={() => setEnd(addDays(start, days - 1))}><Minus /></button>
                  {days > 0 ? days : '—'}
                  <button disabled={!start || days >= 30} aria-label="На ночь больше"
                    onClick={() => setEnd(addDays(start, days > 0 ? days + 1 : 1))}><Plus /></button>
                </div>
              </div>
              <label>Гости
                <select value={guests} onChange={event => setGuests(Number(event.target.value))}>
                  {!validGuests && <option value={guests} disabled>Выберите</option>}
                  {Array.from({ length: hotel.capacity }, (_, i) =>
                    <option key={i} value={i + 1}>{i + 1}</option>
                  )}
                </select>
              </label>
            </div>
            {error ? <p className={ui.error} role="alert">{error}</p> :
              <p className={s.total}>${hotel.price} × {days} = <strong>${total}</strong></p>}
            {showError && state.status === 'error' && <p className={ui.error} role="alert">{state.error}</p>}
          </div>
        </div>
        <div className={s.actions}>
          <button className={ui.button} disabled={Boolean(error)} onClick={() => goTo(2)}>Продолжить</button>
          <Link className={ui.secondary} to={{ pathname: '/hotels/' + hotel.id, search: params.toString() }}>Вернуться к отелю</Link>
        </div>
      </>}
      {step === 2 && <>
        <p>Проверьте данные перед бронированием</p>
        <div className={s.columns}>
          <div className={s.summary}>
            <h2>{hotel.title}</h2>
            <p>{hotel.city}, Шри-Ланка</p>
            <p>{formatDate(start)} {start.slice(0, 4)} — {formatDate(end)} {end.slice(0, 4)}</p>
            <p>Ночей {days} · Гостей {guests}</p>
          </div>
          <div className={s.options}>
            <h2>Оплата при заселении</h2>
            <div className={s.row}><span>За ночь</span><strong>${hotel.price}</strong></div>
            <div className={s.row}><span>Предоплата</span><strong>$0</strong></div>
            <p className={s.total}>${hotel.price} × {days} = <strong>${total}</strong></p>
            <p>Это учебное бронирование. Деньги с карты не списываются.</p>
          </div>
        </div>
        <div className={s.actions}>
          <button className={ui.button} disabled={loading} onClick={confirm}>
            {loading ? 'Бронируем…' : 'Подтвердить бронь'}
          </button>
          <button className={ui.secondary} disabled={loading} onClick={() => goTo(1)}>Изменить даты</button>
        </div>
      </>}
      {state.status === 'data' &&
        <div className={s.success} role="status">
          <img src="/images/completed.webp" alt="" />
          <h2>{hotel.title} · Бронь № {state.data.id}</h2>
          <p>К оплате при заселении ${state.data.total}</p>
          <Link className={ui.button} to="/bookings">Мои бронирования</Link>
        </div>
      }
    </section>
  )
}

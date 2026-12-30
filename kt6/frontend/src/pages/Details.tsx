import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useQuery } from '../requests'
import type { Hotel } from '../types'
import { Favorite } from '../components/Card'
import { NotFound, Status } from '../components/Status'
import ui from '../App.module.css'
import s from './Details.module.css'

const amenities = [
  ['bed', 'Спальня'], ['living', 'Гостиная'], ['bath', 'Ванная'], ['dining', 'Столовая'],
  ['wifi', 'Wi-Fi'], ['ac', 'Кондиционер'], ['fridge', 'Холодильник'], ['tv', 'Телевизор']
]

const activities = [
  ['lake', 'Прогулка на лодке', 'Озеро'],
  ['dog', 'Отдых с питомцем', 'Бассейн'],
  ['shop', 'Местные лавки', 'Покупки'],
  ['beach', 'Снорклинг', 'Пляж']
]

interface HotelDetailsProps {
  id: string
}

export default function Details() {
  const { id } = useParams<{ id: string }>()
  if (!id || !/^[1-9]\d*$/.test(id)) return <NotFound />
  return <HotelDetails key={id} id={id} />
}

function HotelDetails({ id }: HotelDetailsProps) {
  const { state, reload } = useQuery<Hotel>('/hotels/' + id)
  const { search } = useLocation()
  const [selected, setSelected] = useState(0)
  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  if (state.status !== 'data') return <Status />
  const hotel = state.data

  return (
    <div className={ui.container}>
      <div className={s.top}>
        <Link to={'/hotels' + search}>← Все отели</Link>
        <div><h1>{hotel.title}</h1><p>{hotel.city}, Шри-Ланка</p></div>
        <Favorite hotel={hotel} />
      </div>
      <div className={s.gallery}>
        {hotel.images.map((image, i) =>
          <button key={image} className={selected === i ? s.large : ''} onClick={() => setSelected(i)}
            aria-pressed={selected === i} aria-label={'Фото ' + (i + 1)}>
            <img src={image} alt={hotel.title} />
          </button>)}
      </div>
      <section className={s.info}>
        <div>
          <h2>Об отеле</h2>
          <p>{hotel.description}</p>
          <p>{hotel.kind} · Максимум гостей — {hotel.capacity}</p>
        </div>
        <div className={s.book}>
          <h3>Забронировать номер</h3>
          <p><b>${hotel.price}</b> за ночь</p>
          <Link className={ui.button} to={'/booking/' + id + search}>Забронировать</Link>
        </div>
      </section>
      <div className={s.amenities}>
        {amenities.map(([image, name]) =>
          <div key={image}><img src={'/images/' + image + '.png'} alt="" />{name}</div>)}
      </div>
      <h2>Чем заняться на отдыхе</h2>
      <div className={s.activities}>
        {activities.map(([image, name, category]) =>
          <div key={image}>
            <img src={'/images/' + image + '.webp'} loading="lazy" alt={name} />
            <h3>{name}</h3>
            <p>{category}</p>
          </div>)}
      </div>
    </div>
  )
}

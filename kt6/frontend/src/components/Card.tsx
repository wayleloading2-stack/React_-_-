import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Hotel } from '../types'
import { useFavorites } from '../store'
import s from './Card.module.css'

interface CardProps {
  hotel: Hotel
  featured?: boolean
  search?: string
}

export function Favorite({ hotel }: CardProps) {
  const { ids, toggle } = useFavorites()
  const active = ids.includes(hotel.id)
  return (
    <button className={s.heart} onClick={() => toggle(hotel.id)} aria-pressed={active}
      aria-label={(active ? 'Убрать из избранного ' : 'В избранное ') + hotel.title}>
      <Heart size={19} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}

export default function Card({ hotel, featured = false, search = '' }: CardProps) {
  return (
    <article className={featured ? s.featured : s.card}>
      <Link to={'/hotels/' + hotel.id + search}>
        <div className={s.photo}>
          <img loading="lazy" src={hotel.images[0]} alt={hotel.title} />
          <span className={s.badge}><b>${hotel.price}</b> за ночь</span>
        </div>
        <div className={s.caption}>
          <h3>{hotel.title}</h3>
          <p>{hotel.city}, Шри-Ланка</p>
        </div>
      </Link>
      <Favorite hotel={hotel} />
    </article>
  )
}

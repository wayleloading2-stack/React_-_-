import { Link } from 'react-router-dom'
import { useQuery } from '../requests'
import type { Hotel } from '../types'
import Search from '../components/Search'
import Card from '../components/Card'
import { Status } from '../components/Status'
import ui from '../App.module.css'
import s from './Catalog.module.css'

export function cityNames(hotels: Hotel[]) {
  return Array.from(new Set(hotels.map(h => h.city))).sort()
}

export default function Home() {
  const { state, reload } = useQuery<Hotel[]>('/hotels')
  const hotels = state.status === 'data' ? state.data : []
  const cities = cityNames(hotels)

  return (
    <div className={ui.container}>
      <section className={s.hero}>
        <div className={s.intro}>
          <h1>Забудьте о делах,<br />пора в отпуск</h1>
          <p>Домик у озера, вилла с бассейном или отель у океана. Найдите своё место для отдыха на Шри-Ланке.</p>
          <Link className={ui.button} to="/hotels">Выбрать отель</Link>
          <div className={s.stats}>
            <div><img src="/images/traveler.png" alt="" /><b>{hotels.length || '…'}</b> вариантов</div>
            <div><img src="/images/treasure.png" alt="" /><b>4</b> типа жилья</div>
            <div><img src="/images/cities.png" alt="" /><b>{cities.length || '…'}</b> городов</div>
          </div>
        </div>
        <div className={s.frame}><div role="img" aria-label="Солнечный номер с видом на сад" /></div>
      </section>
      {state.status === 'data' ? <>
        <Search cities={cities} />
        <section className={s.section}>
          <h2>Популярные отели</h2>
          <div className={s.featured}>
            {hotels.slice(0, 5).map(h => <Card key={h.id} hotel={h} featured />)}
          </div>
        </section>
        <section className={s.section}>
          <div className={s.title}>
            <h2>Ещё варианты для отдыха</h2>
            <Link className={ui.link} to="/hotels">Все отели →</Link>
          </div>
          <div className={s.grid}>
            {hotels.slice(5).map(h => <Card key={h.id} hotel={h} />)}
          </div>
        </section>
      </> : <Status error={state.status === 'error' ? state.error : undefined} retry={reload} />}
    </div>
  )
}

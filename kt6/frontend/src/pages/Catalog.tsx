import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '../requests'
import { useFavorites } from '../store'
import type { Hotel } from '../types'
import Search from '../components/Search'
import Card from '../components/Card'
import { Status } from '../components/Status'
import { cityNames } from './Home'
import ui from '../App.module.css'
import s from './Catalog.module.css'

interface ResultsProps {
  hotels: Hotel[]
  favorites: boolean
  search: string
}

function Results({ hotels, favorites, search }: ResultsProps) {
  const [sort, setSort] = useState('')
  const [kind, setKind] = useState('')
  const ids = useFavorites(state => state.ids)
  const list = hotels.filter(h => (!favorites || ids.includes(h.id)) && (!kind || h.kind === kind))
  if (sort === 'asc') list.sort((a, b) => a.price - b.price)
  if (sort === 'desc') list.sort((a, b) => b.price - a.price)

  if (!ids.length && favorites) {
    return <div className={ui.center}>
      <h2>Здесь появятся любимые отели</h2>
      <p>Нажмите на сердечко в карточке, чтобы сохранить отель на этом устройстве.</p>
      <Link to="/hotels" className={ui.button}>Выбрать отель</Link>
    </div>
  }

  return (
    <>
      <div className={s.tools}>
        <b>Найдено вариантов · {list.length}</b>
        <select aria-label="Тип жилья" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="">Любое жильё</option>
          {['Отель', 'Коттедж', 'Вилла', 'Апартаменты'].map(item => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Сортировка" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="">По умолчанию</option>
          <option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option>
        </select>
      </div>
      {list.length ? <div className={s.grid}>
        {list.map(h => <Card key={h.id} hotel={h} search={search} />)}
      </div> : <div className={ui.center}>
        <h2>Ничего не нашлось</h2>
        <p>Попробуйте другие даты, город или тип жилья.</p>
        <Link to="/hotels" className={ui.link} onClick={() => setKind('')}>Показать все отели</Link>
      </div>}
    </>
  )
}

interface FilteredResultsProps {
  search: string
}

function FilteredResults({ search }: FilteredResultsProps) {
  const { state, reload } = useQuery<Hotel[]>('/hotels' + search)
  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  if (state.status !== 'data') return <Status />
  return <Results hotels={state.data} search={search} favorites={false} />
}

interface CatalogProps {
  favorites?: boolean
}

export default function Catalog({ favorites = false }: CatalogProps) {
  const { search } = useLocation()
  const { state, reload } = useQuery<Hotel[]>('/hotels')
  if (state.status === 'error') return <Status error={state.error} retry={reload} />
  if (state.status !== 'data') return <Status />

  return (
    <section className={ui.container}>
      <div className={s.heading}>
        <h1>{favorites ? 'Избранное' : 'Отели Шри-Ланки'}</h1>
        {search && !favorites && <Link className={ui.link} to="/hotels">Сбросить поиск</Link>}
      </div>
      {!favorites && <Search key={search} cities={cityNames(state.data)} />}
      {search && !favorites ? <FilteredResults key={'results' + search} search={search} /> :
        <Results key={String(favorites)} hotels={state.data} favorites={favorites} search="" />}
    </section>
  )
}

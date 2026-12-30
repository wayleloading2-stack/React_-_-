import { Link } from 'react-router-dom'
import ui from '../App.module.css'
import s from './Details.module.css'

export default function About() {
  return (
    <section className={ui.container + ' ' + s.about}>
      <div>
        <h1>О LankaStay</h1>
        <p>Здесь собраны отели и виллы Шри-Ланки. Выберите город, даты и число гостей. В поиске останутся варианты, свободные на весь срок поездки.</p>
        <p>Избранное хранится в браузере. Чтобы забронировать номер или отменить поездку, войдите в свой аккаунт.</p>
        <p>Это учебный сервис. В каждом отеле доступен один номер. Бронь сохраняется только в локальной базе. Деньги не списываются, заявки в отели не отправляются.</p>
        <Link to="/hotels" className={ui.button}>Посмотреть отели</Link>
      </div>
      <img src="/images/beach.webp" alt="Песчаный пляж с пальмами" />
    </section>
  )
}

import banner from "../images/banner.webp";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLoad } from "../features/bookSlice";
import { price } from "../utils/bookImage";
import BookCard from "../components/BookCard";
import { useSelector } from "react-redux";

export default function Home() {
  const { data, error } = useLoad("book");
  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;
  const featured = data.find(phone => phone._id === "iphone16");

  return (
    <div className="wrap home">
      {featured && (
        <section className="banner">
          <img src={banner} alt="" />
          <div>
            <h1>{featured.title}</h1>
            <p>{featured.author}</p>
            <div className="offer">
              <Link to={"/book/" + featured._id} className="primary">Подробнее</Link>
              <strong>{featured.quantity ? price(featured.price) : "Нет в наличии"}</strong>
            </div>
          </div>
        </section>
      )}
      <div className="section-title">
        <h2>Популярные модели</h2>
        <Link to="/shop">Весь каталог <ArrowRight size={18} /></Link>
      </div>
      <div className="grid">
        {data.slice(0, 4).map(phone => <BookCard key={phone._id} phone={phone} />)}
      </div>
    </div>
  );
}

export function Saved() {
  const saved = useSelector(state => state.books.saved);
  const { data, error } = useLoad("book");
  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;
  const phones = data.filter(phone => saved.includes(phone._id));
  return (
    <section className="wrap">
      <div className="section-title">
        <h1>Избранное</h1>
        <Link to="/shop">В каталог →</Link>
      </div>
      {!phones.length && <p>Нажмите на сердечко рядом со смартфоном, чтобы сохранить его здесь.</p>}
      <div className="grid">
        {phones.map(phone => <BookCard key={phone._id} phone={phone} />)}
      </div>
    </section>
  );
}

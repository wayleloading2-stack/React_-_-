import { Link } from "react-router-dom";
import { photo, price } from "../utils/bookImage";
import { Heart, ChartNoAxesColumn } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleSaved, toggleCompare } from "../features/bookSlice";

export default function BookCard({ phone }) {
  return (
    <article className="card">
      <Link to={"/book/" + phone._id}>
        <div className="portrait"><img src={photo(phone)} alt={phone.title} /></div>
        <h3>{phone.title}</h3>
        <span>{phone.author}</span>
        <strong>{phone.quantity ? price(phone.price) : "Нет в наличии"}</strong>
      </Link>
      <div className="tools">
        <Favorite id={phone._id} />
        <CompareButton id={phone._id} />
      </div>
    </article>
  );
}

export function Favorite({ id, withText }) {
  const active = useSelector(state => state.books.saved.includes(id));
  const dispatch = useDispatch();
  const text = active ? "Убрать из избранного" : "В избранное";
  return (
    <button className={withText ? "primary" : "heart"} title={text} aria-label={text} aria-pressed={active}
      onClick={() => dispatch(toggleSaved(id))}>
      <Heart size={20} fill={active ? "currentColor" : "none"} />
      {withText && text}
    </button>
  );
}

export function CompareButton({ id, withText }) {
  const active = useSelector(state => state.books.compared.includes(id));
  const dispatch = useDispatch();
  const text = active ? "Убрать из сравнения" : "Сравнить";
  return (
    <button className="compare-button" aria-label={text} title={text} aria-pressed={active}
      onClick={() => dispatch(toggleCompare(id))}>
      <ChartNoAxesColumn size={22} strokeWidth={2.6} />
      {withText && text}
    </button>
  );
}

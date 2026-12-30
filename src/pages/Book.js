import { Favorite, CompareButton } from "../components/BookCard";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ChevronRight, Check, X, Plus } from "lucide-react";
import { useLoad, toggleSaved, toggleCompare } from "../features/bookSlice";
import { photo, price, specs } from "../utils/bookImage";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api, canEdit } from "../features/authSlice";

export default function Book() {
  const { id } = useParams();
  const { data: phone, error } = useLoad("book/" + id);
  if (!phone) return <p className="notice">{error || "Загрузка…"}</p>;
  const rows = Object.entries(specs(phone));

  return (
    <section className="wrap">
      <div className="crumbs">
        <Link to="/">Главная</Link><ChevronRight size={14} />
        <Link to="/shop">Смартфоны</Link><ChevronRight size={14} />
        {phone.title}
      </div>
      <div className="detail">
        <div className="portrait"><img src={photo(phone)} alt={phone.title} /></div>
        <div>
          <h1>{phone.title}</h1>
          <p>{phone.author}</p>
          <div className="cost">
            <strong>{price(phone.price)}</strong>
            {phone.quantity ? <span><Check size={18} />В наличии, {phone.quantity} шт.</span> : "Нет в наличии"}
          </div>
          <div className="actions">
            <Favorite id={id} withText />
            <CompareButton id={id} withText />
          </div>
          {rows.length > 0 && <h3>Характеристики</h3>}
          <dl>
            {rows.map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <Manage item={phone} />
        </div>
      </div>
    </section>
  );
}

function Manage({ item }) {
  const user = useSelector(state => state.auth.user);
  const saved = useSelector(state => state.books.saved);
  const compared = useSelector(state => state.books.compared);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  async function remove() {
    if (!window.confirm("Удалить «" + item.title + "» из каталога?")) return;
    try {
      await api("book/delete/" + item._id, "DELETE");
      if (saved.includes(item._id)) dispatch(toggleSaved(item._id));
      if (compared.includes(item._id)) dispatch(toggleCompare(item._id));
      navigate("/shop", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  if (!canEdit(user, item)) return null;
  return (
    <div className="actions manage">
      <Link to={"/edit/" + item._id}>Изменить</Link>
      <button onClick={remove}>Удалить</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function Compare() {
  const compared = useSelector(state => state.books.compared);
  const dispatch = useDispatch();
  const { data, error } = useLoad("book");
  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;
  const phones = data.filter(phone => compared.includes(phone._id));
  const rows = phones.map(phone => ({ "Память и цвет": phone.author, ...specs(phone) }));
  const names = [...new Set(rows.flatMap(row => Object.keys(row)))];

  return (
    <section className="wrap">
      <div className="section-title">
        <h1>Сравнение <small>{phones.length}</small></h1>
        <Link to="/shop"><Plus size={18} />Добавить модель</Link>
      </div>
      {!phones.length ? <p>Откройте каталог и нажмите «Сравнить» у нужных моделей.</p> : (
        <div className="comparison">
          <table>
            <thead>
              <tr>
                <td></td>
                {phones.map(phone => (
                  <th key={phone._id} scope="col">
                    <button aria-label={"Убрать " + phone.title} onClick={() => dispatch(toggleCompare(phone._id))}><X size={19} /></button>
                    <Link to={"/book/" + phone._id}>
                      <img src={photo(phone)} alt="" />
                      {phone.title}
                      <strong>{price(phone.price)}</strong>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {names.map(name => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {rows.map((row, i) => <td key={phones[i]._id}>{row[name] || "—"}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

import { Link, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useLoad } from "../features/bookSlice";
import BookCard from "../components/BookCard";

export default function Shop() {
  const { data, error } = useLoad("book");
  const [params, setParams] = useSearchParams();
  const [brands, setBrands] = useState([]);
  const [memory, setMemory] = useState("");
  const [limit, setLimit] = useState("");
  const [sort, setSort] = useState("");
  const query = params.get("q") || "";

  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;

  const names = [...new Set(data.map(phone => phone.category?.name).filter(Boolean))].sort();
  const words = query.toLowerCase().trim().split(/\s+/);
  const phones = data.filter(phone => {
    const brand = phone.category?.name || "";
    const text = [phone.title, phone.author, brand].join(" ").toLowerCase();
    return words.every(word => text.includes(word)) &&
      (!brands.length || brands.includes(brand)) &&
      (!memory || phone.author.startsWith(memory + " ГБ")) &&
      (!limit || phone.price <= Number(limit));
  });
  if (sort === "low") phones.sort((a, b) => a.price - b.price);
  if (sort === "high") phones.sort((a, b) => b.price - a.price);

  function choose(name) {
    if (brands.includes(name)) setBrands(brands.filter(brand => brand !== name));
    else setBrands([...brands, name]);
  }

  function reset() {
    setBrands([]);
    setMemory("");
    setLimit("");
    setParams({});
  }

  return (
    <section className="wrap">
      <div className="section-title">
        <h1>{query ? "Поиск «" + query + "»" : "Смартфоны"} <small>{phones.length}</small></h1>
        <select aria-label="Сортировка" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="">По умолчанию</option>
          <option value="low">Сначала дешевле</option>
          <option value="high">Сначала дороже</option>
        </select>
      </div>
      <div className="catalog">
        <aside>
          <h3>Бренд</h3>
          <div className="brands">
            {names.map(name => <label key={name}>
              <input type="checkbox" checked={brands.includes(name)} onChange={() => choose(name)} />{name}
            </label>)}
          </div>
          <h3>Встроенная память</h3>
          <div className="memory">
            {["128", "256", "512"].map(size => (
              <button key={size} aria-pressed={memory === size}
                onClick={() => setMemory(memory === size ? "" : size)}>{size} ГБ</button>
            ))}
          </div>
          <label className="limit">Цена до, ₽
            <input type="number" placeholder="Любая цена" min="0"
              value={limit} onChange={event => setLimit(event.target.value)} />
          </label>
          <button onClick={reset} className="reset">Сбросить фильтры</button>
        </aside>
        {phones.length ? (
          <div className="grid">
            {phones.map(phone => <BookCard key={phone._id} phone={phone} />)}
          </div>
        ) : (
          <div>Таких моделей нет. <Link to="/shop" onClick={reset}>Показать все смартфоны</Link></div>
        )}
      </div>
    </section>
  );
}

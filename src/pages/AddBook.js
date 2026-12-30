import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../features/authSlice";
import { useLoad } from "../features/bookSlice";

export default function AddBook({ current = {} }) {
  const id = current._id;
  const categories = useLoad("category");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  if (!categories.data) return <p className="notice">{categories.error || "Загрузка…"}</p>;

  async function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const file = form.get("image");
    if (file.size > 5 * 1024 * 1024) return setError("Выберите фото размером до 5 МБ.");
    if (!file.name) form.delete("image");
    if (!form.get("title").trim() || !form.get("author").trim()) {
      return setError("Укажите модель, память и цвет.");
    }

    const clearCategory = current.category && !form.get("category");
    if (!form.get("category")) form.delete("category");
    setPending(true);
    setError("");
    try {
      const path = id ? "book/update/" + id : "book/create";
      const result = await api(path, id ? "PATCH" : "POST", form);
      if (clearCategory) await api(path, "PATCH", { category: null });
      navigate("/book/" + result._id);
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <form className="panel editor" onSubmit={save}>
      <h1>{id ? "Изменить смартфон" : "Добавить смартфон"}</h1>
      <label>Модель<input name="title" defaultValue={current.title} required /></label>
      <label>Память и цвет<input name="author" defaultValue={current.author} required /></label>
      <label>Характеристики<textarea name="description" rows={5} placeholder={"Экран: 6,1″ OLED\nПроцессор: Apple A18"} defaultValue={current.description} /></label>
      <div className="pair">
        <label>Цена, ₽<input name="price" type="number" min="0" step="0.01" defaultValue={current.price} required /></label>
        <label>Количество<input name="quantity" type="number" min="0" defaultValue={current.quantity ?? 1} required /></label>
      </div>
      <label>Бренд
        <select name="category" defaultValue={current.category?._id || ""}>
          <option value="">Без бренда</option>
          {categories.data.map(option => <option key={option._id} value={option._id}>{option.name}</option>)}
        </select>
      </label>
      <label>Фотография до 5 МБ
        <input type="file" name="image" accept="image/jpeg,image/webp,image/png,image/gif" />
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="submit" disabled={pending} className="primary">Сохранить</button>
        <Link to={id ? "/book/" + id : "/shop"}>Отмена</Link>
      </div>
    </form>
  );
}

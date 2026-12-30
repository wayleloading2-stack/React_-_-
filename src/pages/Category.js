import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../features/authSlice";
import { useLoad } from "../features/bookSlice";

export default function Category() {
  const { data, setData, error } = useLoad("category");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    if (!name) return setMessage("Введите название бренда.");
    setPending(true);
    setMessage("");
    try {
      const category = await api("category/create", "POST", { name });
      setData([...data, category]);
      form.reset();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h1>Бренды</h1>
      <label>Новый бренд<input name="name" required maxLength={70} /></label>
      {(message || error) && <p role="alert">{message || error}</p>}
      <button className="primary" type="submit" disabled={!data || pending}>Добавить</button>
      <ul>{data?.map(category => <li key={category._id}>{category.name}</li>)}</ul>
      <Link to="/add">Добавить смартфон →</Link>
    </form>
  );
}

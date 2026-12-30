import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUser, api } from "../features/authSlice";

export default function Login({ register, children }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    fields.email = fields.email.trim().toLowerCase();
    if (register && (!fields.firstName.trim() || !fields.lastName.trim())) {
      return setError("Заполните имя и фамилию.");
    }
    setPending(true);
    setError("");
    try {
      const path = register ? "user/registration" : "user/login";
      const result = await api(path, "POST", fields);
      localStorage.setItem("token", result.token);
      dispatch(setUser(result.user));
      navigate("/shop");
    } catch (err) {
      setError(err.message);
      setPending(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h1>{register ? "Регистрация" : "Вход"}</h1>
      {children}
      <label>Почта<input name="email" type="email" autoComplete="email" required /></label>
      <label>Пароль
        <input name="password" type="password" minLength={register ? 6 : 1}
          autoComplete={register ? "new-password" : "current-password"}
          placeholder={register ? "Минимум 6 символов" : ""} required />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="submit" className="primary" disabled={pending}>
        {register ? "Зарегистрироваться" : "Войти"}
      </button>
      {register
        ? <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
        : <p>Нет аккаунта? <Link to="/register">Зарегистрироваться</Link></p>}
    </form>
  );
}

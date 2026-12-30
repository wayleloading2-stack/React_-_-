import logo from "../images/logo.svg";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, LayoutGrid, LogOut, Search, UserRound, ChartNoAxesColumn } from "lucide-react";
import { setUser } from "../features/authSlice";

export default function Header() {
  const user = useSelector(state => state.auth.user);
  const saved = useSelector(state => state.books.saved);
  const compared = useSelector(state => state.books.compared);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  function logout() {
    localStorage.removeItem("token");
    dispatch(setUser(null));
    navigate("/");
  }

  function search(event) {
    event.preventDefault();
    const text = event.currentTarget.elements.q.value.trim();
    navigate(text ? "/shop?q=" + encodeURIComponent(text) : "/shop");
  }

  return (
    <header>
      <div className="wrap top">
        <Link to="/" className="brand"><img src={logo} alt="" />сота</Link>
        <Link to="/shop" className="primary menu"><LayoutGrid size={18} />Каталог</Link>
        <form className="search" role="search" onSubmit={search}>
          <input type="search" name="q" placeholder="Найти смартфон" aria-label="Поиск смартфонов"
            key={params.get("q")} defaultValue={params.get("q") || ""} />
          <button type="submit" aria-label="Найти"><Search size={21} /></button>
        </form>
        <nav>
          <NavLink to="/compare" aria-label="Сравнение">
            <ChartNoAxesColumn strokeWidth={2.6} /><span>Сравнение</span>
            {compared.length > 0 && <b>{compared.length}</b>}
          </NavLink>
          <NavLink to="/saved" aria-label="Избранное">
            <Heart /><span>Избранное</span>{saved.length > 0 && <b>{saved.length}</b>}
          </NavLink>
          {user ? (
            <button onClick={logout} aria-label="Выйти"><LogOut /><span>Выйти</span></button>
          ) : (
            <NavLink to="/login" aria-label="Войти"><UserRound /><span>Войти</span></NavLink>
          )}
        </nav>
      </div>
      {user && <div className="wrap account">
        <Link to="/add">Добавить смартфон</Link>
        <Link to="/category">Бренды</Link>
      </div>}
    </header>
  );
}

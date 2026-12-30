import "@fontsource-variable/manrope";
import "./App.css";
import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setUser, api } from "./features/authSlice";
import Header from "./components/Header";
import Home, { Saved } from "./pages/Home";
import Shop from "./pages/Shop";
import Book, { Compare } from "./pages/Book";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddBook from "./pages/AddBook";
import EditBook from "./pages/EditBook";
import Category from "./pages/Category";

function Private({ children }) {
  const user = useSelector(state => state.auth.user);
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const [checking, setChecking] = useState(!!localStorage.getItem("token"));
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      api("user/me")
        .then(user => dispatch(setUser(user)))
        .catch(() => dispatch(setUser(null)))
        .finally(() => setChecking(false));
    }
  }, [dispatch]);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (checking) return <p className="notice">Загрузка…</p>;

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/book/:id" element={<Book />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/category" element={<Private><Category /></Private>} />
          <Route path="/add" element={<Private><AddBook /></Private>} />
          <Route path="/edit/:id" element={<Private><EditBook /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

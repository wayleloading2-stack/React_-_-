import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { canEdit } from "../features/authSlice";
import { useLoad } from "../features/bookSlice";
import AddBook from "./AddBook";

export default function EditBook() {
  const { id } = useParams();
  const user = useSelector(state => state.auth.user);
  const { data, error } = useLoad("book/" + id);
  if (!data) return <p className="notice">{error || "Загрузка…"}</p>;
  if (!canEdit(user, data)) return <p className="notice">Нет прав на изменение.</p>;
  return <AddBook current={data} />;
}

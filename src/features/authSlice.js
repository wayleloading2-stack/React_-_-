import { createSlice } from "@reduxjs/toolkit";
import { API_URL } from "../utils/bookImage";

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    }
  }
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;

export function canEdit(user, item) {
  return user && item.user && (user.role === "admin" || user.id === item.user?._id);
}

export async function api(path, method = "GET", body) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = "Bearer " + token;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_URL + "/api/" + path, { method, headers, body });
  } catch {
    throw new Error("Нет связи с сервером. Проверьте подключение и повторите попытку.");
  }

  if (response.status === 401) {
    localStorage.removeItem("token");
    throw new Error("Войдите в аккаунт ещё раз.");
  }
  if (response.status === 404) throw new Error("Эта позиция больше не доступна.");
  if (response.status >= 500) throw new Error("Сервер не смог обработать запрос.");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

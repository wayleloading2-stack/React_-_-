import { createSlice } from "@reduxjs/toolkit";
import { useState, useEffect } from "react";
import { api } from "./authSlice";
import { products } from "../utils/bookImage";

function toggle(list, id) {
  if (list.includes(id)) return list.filter(value => value !== id);
  return [...list, id];
}

const bookSlice = createSlice({
  name: "books",
  initialState: {
    saved: JSON.parse(localStorage.getItem("sota-saved") || "[]"),
    compared: JSON.parse(localStorage.getItem("sota-compared") || "[]")
  },
  reducers: {
    toggleSaved(state, action) {
      state.saved = toggle(state.saved, action.payload);
    },
    toggleCompare(state, action) {
      state.compared = toggle(state.compared, action.payload);
    }
  }
});

export const { toggleSaved, toggleCompare } = bookSlice.actions;
export default bookSlice.reducer;

async function load(path) {
  if (path === "book") {
    const data = await api(path);
    const added = data.filter(item => item.user);
    return [...products, ...added];
  }
  const product = products.find(item => path === "book/" + item._id);
  return product || api(path);
}

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!path) return;
    let active = true;
    setError("");
    setData(null);
    load(path)
      .then(result => { if (active) setData(result); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [path]);
  return { data, error, setData };
}

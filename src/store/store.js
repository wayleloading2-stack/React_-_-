import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../features/authSlice";
import bookSlice from "../features/bookSlice";

export const store = configureStore({
  reducer: {
    auth: authSlice,
    books: bookSlice,
  },
});

store.subscribe(() => {
  const { saved, compared } = store.getState().books;
  localStorage.setItem("sota-saved", JSON.stringify(saved));
  localStorage.setItem("sota-compared", JSON.stringify(compared));
});

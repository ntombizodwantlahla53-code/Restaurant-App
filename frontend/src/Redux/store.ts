import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import foodReducer from "../features/foodSlice";
import cartReducer from "../features/cartSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    food: foodReducer,
    cart: cartReducer
  }
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
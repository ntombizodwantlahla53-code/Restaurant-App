import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface CartOption {
  id: number;
  option_type: string;
  name: string;
  price: number;
  included: boolean;
}
export interface CartItem {
  cart_item_id: number;
  food_item_id: number;
  quantity: number;
  options: CartOption[];
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  extraPrice: number;
  unit_price: number;
  subtotal: number;
}
interface CartState {
  items: CartItem[];
  loading: boolean;
  error: string | null;
}
interface RootAuthState {
  auth: {
    token: string | null;
  };
}
const initialState: CartState = {
  items: [],
  loading: false,
  error: null
};
const API_URL = "http://localhost:3000/api/cart";

export const loadCart = createAsyncThunk(
  "cart/loadCart",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootAuthState;
      const token = state.auth.token;
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || "Could not load cart");
      }
      return Array.isArray(data) ? data : data.cart || data.items || [];
    } catch (error) {
      return rejectWithValue("Could not connect to the server");
    }
  }
);
export const addItemToCart = createAsyncThunk(
  "cart/addItemToCart",
  async (
    item: {
      food_item_id: number;
      quantity: number;
      option_ids: number[];
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootAuthState;
      const token = state.auth.token;
      const response = await fetch(`${API_URL}/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(item)
      });
      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || "Could not add item to cart");
      }
      return data;
    } catch (error) {
      return rejectWithValue("Could not connect to the server");
    }
  }
);
export const updateCartItemQuantity = createAsyncThunk(
  "cart/updateQuantity",
  async (
    item: { id: number; quantity: number },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as RootAuthState;
      const token = state.auth.token;
      const response = await fetch(`${API_URL}/items/${item.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: item.quantity })
      });
      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || "Could not update quantity");
      }
      return data;
    } catch (error) {
      return rejectWithValue("Could not connect to the server");
    }
  }
);
export const removeCartItem = createAsyncThunk(
  "cart/removeCartItem",
  async (id: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootAuthState;
      const token = state.auth.token;
      const response = await fetch(`${API_URL}/items/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Could not remove item");
      }
      return id;
    } catch (error) {
      return rejectWithValue("Could not connect to the server");
    }
  }
);
export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootAuthState;
      const token = state.auth.token;
      const response = await fetch(API_URL, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Could not clear cart");
      }
      return true;
    } catch (error) {
      return rejectWithValue("Could not connect to the server");
    }
  }
);
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addItemToCart.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(updateCartItemQuantity.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item.cart_item_id !== action.payload
        );
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.items = [];
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  }
});
export default cartSlice.reducer;
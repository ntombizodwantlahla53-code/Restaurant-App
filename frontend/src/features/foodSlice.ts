import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { FoodCategory, FoodItem, FoodState } from "../types/foodTypes";

interface HomeData {
  categories: FoodCategory[];
  foodItems: FoodItem[];
}

export const fetchHomeData = createAsyncThunk<HomeData>(
  "food/fetchHomeData",
  async (_, { rejectWithValue }) => {
    try {
      const [categoriesResponse, itemsResponse] = await Promise.all([
        fetch("http://localhost:3000/api/food/categories"),
        fetch("http://localhost:3000/api/food/items")
      ]);

      if (!categoriesResponse.ok || !itemsResponse.ok) {
        return rejectWithValue("Could not load food data");
      }

      const categories = await categoriesResponse.json();
      const foodItems = await itemsResponse.json();

      return { categories, foodItems };
    } catch (error) {
      return rejectWithValue("Could not connect to the server");
    }
  }
);

const initialState: FoodState = {
  categories: [],
  foodItems: [],
  loading: false,
  error: null
};

const foodSlice = createSlice({
  name: "food",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHomeData.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload.categories;
        state.foodItems = action.payload.foodItems;
      })
      .addCase(fetchHomeData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || "Something went wrong";
      });
  }
});

export default foodSlice.reducer;
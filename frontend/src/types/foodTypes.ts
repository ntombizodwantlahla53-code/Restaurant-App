export interface FoodCategory {
  id: number;
  name: string;
}

export interface FoodItem {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  available: boolean;
  category_name: string | null;
}

export interface FoodState {
  categories: FoodCategory[];
  foodItems: FoodItem[];
  loading: boolean;
  error: string | null;
}
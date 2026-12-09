export interface Food {
  categories: {
    id: number;
    name: string;
  }[];

  foodItems: {
    id: number;
    category_id: number;
    name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    available: boolean;
    category_name: string | null;
  }[];

  loading: boolean;
  error: string | null;
}
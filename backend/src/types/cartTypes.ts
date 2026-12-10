export interface CartOption {
  id: number;
  option_type: string;
  name: string;
  price: number;
  included: boolean;
}
export interface CartItem {
  id: number;
  food_item_id: number;
  quantity: number;
  options: CartOption[] | null;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  subtotal: number;
}
export interface Cart {
  items: CartItem[];
  total: number;
}
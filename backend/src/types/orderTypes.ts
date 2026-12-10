export interface OrderItem {
  id: number;
  food_item_id: number;
  food_name: string;
  quantity: number;
  unit_price: number;
  options: {
    id: number;
    option_type: string;
    name: string;
    price: number;
    included: boolean;
  }[] | null;
}
export interface Order {
  id: number;
  user_id: number;
  delivery_address: string;
  total: number;
  payment_status: string;
  order_status: string;
  payment_reference: string | null;
  created_at: Date;
}
export interface CheckoutRequest {
  delivery_address: string;
}
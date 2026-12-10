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
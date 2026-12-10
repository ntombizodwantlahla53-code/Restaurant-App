export interface CheckoutRequest {
  delivery_address: string;
}
export interface CheckoutResponse {
  message: string;
  order_id: number;
  payment_url: string;
  reference: string;
}
export interface PaymentVerificationResponse {
  message: string;
  order: {
    id: number;
    payment_status: string;
    order_status: string;
  };
}
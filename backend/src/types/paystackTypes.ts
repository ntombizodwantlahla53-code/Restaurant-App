export interface PaystackPayment {
  authorization_url: string;
  access_code: string;
  reference: string;
}
export interface PaystackVerification {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  metadata: {
    order_id: number;
  };
}
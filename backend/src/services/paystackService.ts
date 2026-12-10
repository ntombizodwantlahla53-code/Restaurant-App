const PAYSTACK_URL = "https://api.paystack.co";

const getHeaders = () => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Paystack secret key is not configured");
  }
  return {
    Authorization: `Bearer ${secretKey}`,
    "Content-Type": "application/json"
  };
};
export const initializePayment = async (
  email: string,
  amount: number,
  orderId: number
) => {
  const callbackUrl = process.env.PAYSTACK_CALLBACK_URL;
  if (!callbackUrl) {
    throw new Error("Paystack callback URL is not configured");
  }
  const response = await fetch(`${PAYSTACK_URL}/transaction/initialize`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      email,
      amount: Math.round(amount * 100),
      currency: "ZAR",
      callback_url: callbackUrl,
      metadata: {
        order_id: orderId
      }
    })
  });
  const data = await response.json();

  if (!response.ok || !data.status) {
    throw new Error(data.message || "Could not start Paystack payment");
  }
  return data.data;
};
export const verifyPayment = async (reference: string) => {
  const response = await fetch(
    `${PAYSTACK_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: getHeaders()
    }
  );
  const data = await response.json();
  if (!response.ok || !data.status) {
    throw new Error(data.message || "Could not verify payment");
  }
  return data.data;
};
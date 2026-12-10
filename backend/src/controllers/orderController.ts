import { Request, Response } from "express";
import pool from "../config/database";
import {createOrder,savePaymentReference,getOrderForPayment,completeOrderPayment} from "../services/orderService";
import {initializePayment,verifyPayment as verifyPaystackPayment} from "../services/paystackService";

export const checkout = async (req: Request, res: Response) => {
  try {
    const { delivery_address } = req.body;
    if (
      typeof delivery_address !== "string" ||
      delivery_address.trim() === ""
    ) {
      return res.status(400).json({ message: "Delivery address is required" });
    }
    const userResult = await pool.query( "SELECT email FROM users WHERE id = $1",
      [req.userId]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const order = await createOrder(
      req.userId!,
      delivery_address.trim()
    );
    const payment = await initializePayment(
      userResult.rows[0].email,
      Number(order.total),
      order.id
    );
    await savePaymentReference(
      order.id,
      req.userId!,
      payment.reference
    );
    return res.status(201).json({ message: "Order created. Complete your payment", order_id: order.id, payment_url: payment.authorization_url, reference: payment.reference });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Checkout failed";
    if (message === "Your cart is empty") {
      return res.status(400).json({ message });
    }
    return res.status(500).json({ message: "Could not complete checkout" });
  }
};
export const verifyOrderPayment = async (
  req: Request,
  res: Response
) => {
  try {
    const reference = String(req.params.reference || "");

    if (!reference) {
      return res.status(400).json({
        message: "Payment reference is required"
      });
    }
    const payment = await verifyPaystackPayment(reference);

    if (payment.status !== "success") {
      return res.status(400).json({ message: "Payment was not successful" });
    }
    const orderId = Number(payment.metadata?.order_id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order information" });
    }

    const order = await getOrderForPayment(orderId, req.userId!);

    if (!order || order.payment_reference !== reference) {
      return res.status(404).json({ message: "Order or payment reference not found"});
    }
    if (Number(payment.amount) !== Math.round(Number(order.total) * 100)) {
      return res.status(400).json({ message: "Payment amount does not match the order" });
    }
    const updatedOrder = await completeOrderPayment(
      orderId,
      req.userId!,
      reference
    );
    return res.status(200).json({ message: "Payment successful. Your order has been placed.", order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not verify payment" });
  }
};
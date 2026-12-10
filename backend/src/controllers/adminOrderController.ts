import { Request, Response } from "express";
import {getAllOrders,getOrderItems,updateOrderStatus} from "../services/adminOrderService";

export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await getAllOrders();
    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not get orders" });
  }
};
export const getOrderDetails = async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID" });
    }
    const orders = await getAllOrders();
    const order = orders.find((item) => item.id === orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const items = await getOrderItems(orderId);

    res.status(200).json({
      order,
      items
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not get order details" });
  }
};
export const editOrderStatus = async (req: Request, res: Response) => {
  try {
    const orderId = Number(req.params.id);
    const { order_status } = req.body;
    const allowedStatuses = ["pending","processing","completed","cancelled"];
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID" });
    }
    if (!allowedStatuses.includes(order_status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }
    const order = await updateOrderStatus(orderId, order_status);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json({ message: "Order status updated successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not update order status" });
  }
};
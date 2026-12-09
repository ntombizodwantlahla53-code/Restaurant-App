import { Request, Response } from "express";
import {getCart,addCartItem,updateCartItemQuantity,removeCartItem,clearCart} from "../services/cartService";

export const viewCart = async (req: Request, res: Response) => {
  try {
    const cart = await getCart(req.userId!);
    return res.status(200).json(cart);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not get cart" });
  }
};
export const addItemToCart = async (req: Request, res: Response) => {
  try {
    const { food_item_id, quantity, option_ids } = req.body;
    if (
      !Number.isInteger(Number(food_item_id)) ||
      Number(food_item_id) <= 0
    ) {
      return res.status(400).json({ message: "Invalid food item ID" });
    }
    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }
    if (
      option_ids !== undefined &&
      (!Array.isArray(option_ids) ||
        !option_ids.every(
          (id: unknown) => Number.isInteger(Number(id)) && Number(id) > 0
        ))
    ) {
      return res.status(400).json({ message: "Invalid food options" });
    }
    const cartItem = await addCartItem(
      req.userId!,
      Number(food_item_id),
      Number(quantity),
      (option_ids || []).map(Number)
    );
    return res.status(201).json({ message: "Item added to cart", cartItem });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Could not add item to cart";
    if (
      message === "Food item not found or unavailable" ||
      message === "One or more selected options are invalid" ||
      message === "You can select a maximum of two sides" ||
      message === "You can select a maximum of one drink"
    ) {
      return res.status(400).json({ message });
    }
    return res.status(500).json({ message: "Could not add item to cart" });
  }
};
export const changeCartItemQuantity = async (
  req: Request,
  res: Response
) => {
  try {
    const cartItemId = Number(req.params.id);
    const { quantity } = req.body;

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return res.status(400).json({ message: "Invalid cart item ID" });
    }
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }
    const cartItem = await updateCartItemQuantity(
      req.userId!,
      cartItemId,
      Number(quantity)
    );
    if (!cartItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    return res.status(200).json({ message: "Cart quantity updated", cartItem });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not update cart item" });
  }
};
export const deleteCartItem = async (req: Request, res: Response) => {
  try {
    const cartItemId = Number(req.params.id);

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return res.status(400).json({ message: "Invalid cart item ID" });
    }
    const cartItem = await removeCartItem(req.userId!, cartItemId);

    if (!cartItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    return res.status(200).json({ message: "Item removed from cart" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not remove cart item" });
  }
};
export const deleteCart = async (req: Request, res: Response) => {
  try {
    await clearCart(req.userId!);

    return res.status(200).json({ message: "Cart cleared successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Could not clear cart" });
  }
};
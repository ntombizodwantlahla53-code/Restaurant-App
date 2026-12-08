import { Request, Response } from "express";
import { getFoodItems } from "../services/foodItemService";

export const getItems = async (req: Request, res: Response) => {
  try {
    const foodItems = await getFoodItems();

    res.status(200).json(foodItems);
  } catch (error) {
    console.error("Error getting food items:", error);

    res.status(500).json({
      message: "Failed to get food items"
    });
  }
};
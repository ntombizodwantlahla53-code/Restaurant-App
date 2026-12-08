import { Request, Response } from "express";
import { getFoodCategories } from "../services/foodCategoryService";

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await getFoodCategories();

    res.status(200).json(categories);
  } catch (error) {
    console.error("Error getting food categories:", error);

    res.status(500).json({
      message: "Failed to get food categories"
    });
  }
};
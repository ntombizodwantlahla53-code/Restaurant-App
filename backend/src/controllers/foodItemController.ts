import { Request, Response } from "express";
import {getFoodItems,getAllFoodItems,addFoodItem,updateFoodItem,deleteFoodItem} from "../services/foodItemService";

export const getItems = async (req: Request, res: Response) => {
  try {
    const foodItems = await getFoodItems();

    res.status(200).json(foodItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to get food items" });
  }
};

export const getAllItems = async (req: Request, res: Response) => {
  try {
    const foodItems = await getAllFoodItems();
    res.status(200).json(foodItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to get all food items" });
  }
};

export const createItem = async (req: Request, res: Response) => {
  try {
    const { category_id, name, description, price, image_url } = req.body;
    if (!category_id || !name || price === undefined) {
      return res.status(400).json({
        message: "Category, food name and price are required"
      });
    }
    if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
      return res.status(400).json({ message: "Invalid category" });
    }
    if (Number(price) < 0 || !Number.isFinite(Number(price))) {
      return res.status(400).json({ message: "Invalid food price" });
    }

    const foodItem = await addFoodItem(
      Number(category_id),
      name.trim(),
      description || "",
      Number(price),
      image_url || null
    );
    res.status(201).json({ message: "Food item added successfully", foodItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to add food item" });
  }
};

export const editItem = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { category_id, name, description, price, image_url, available } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid food item ID" });
    }
    if (!category_id || !name || price === undefined) {
      return res.status(400).json({
        message: "Category, food name and price are required"
      });
    }
    if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
      return res.status(400).json({ message: "Invalid category" });
    }
    if (Number(price) < 0 || !Number.isFinite(Number(price))) {
      return res.status(400).json({ message: "Invalid food price" });
    }
    const foodItem = await updateFoodItem(
      id,
      Number(category_id),
      name.trim(),
      description || "",
      Number(price),
      image_url || null,
      available === undefined ? true : available
    );
    if (!foodItem) {
      return res.status(404).json({ message: "Food item not found" });
    }
    res.status(200).json({ message: "Food item updated successfully", foodItem});
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update food item" });
  }
};

export const removeItem = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid food item ID" });
    }
    const foodItem = await deleteFoodItem(id);
    if (!foodItem) {
      return res.status(404).json({ message: "Food item not found" });
    }
    res.status(200).json({ message: "Food item deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not delete food item. It may already be included in an order."});
  }
};
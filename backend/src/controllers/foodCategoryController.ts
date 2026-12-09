import { Request, Response } from "express";
import {getFoodCategories,addFoodCategory,updateFoodCategory,deleteFoodCategory} from "../services/foodCategoryService";

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await getFoodCategories();

    res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to get food categories" });
  }
};
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }
    const category = await addFoodCategory(name.trim());
    res.status(201).json({
      message: "Category added successfully",
      category
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to add category" });
  }
};
export const editCategory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { name } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }
    const category = await updateFoodCategory(id, name.trim());
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.status(200).json({ message: "Category updated successfully", category});
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update category" });
  }
};
export const removeCategory = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid category ID" });
    }
    const category = await deleteFoodCategory(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not delete category.It may still contain food items."});
  }
};
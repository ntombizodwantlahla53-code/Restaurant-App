import { Request, Response } from "express";
import {getFoodItemOptions,getAllFoodItemOptions,addFoodItemOption,updateFoodItemOption,deleteFoodItemOption} from "../services/foodOptionService";

const validOptionTypes = ["side", "drink", "extra", "ingredient"];
export const getOptions = async (req: Request, res: Response) => {
  try {
    const foodItemId = Number(req.params.id);
    if (!Number.isInteger(foodItemId) || foodItemId <= 0) {
      return res.status(400).json({ message: "Invalid food item ID" });
    }
    const options = await getFoodItemOptions(foodItemId);
    return res.status(200).json(options);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to get food item options" });
  }
};
export const getAdminOptions = async (req: Request, res: Response) => {
  try {
    const foodItemId = Number(req.params.id);
    if (!Number.isInteger(foodItemId) || foodItemId <= 0) {
      return res.status(400).json({ message: "Invalid food item ID" });
    }
    const options = await getAllFoodItemOptions(foodItemId);
    return res.status(200).json(options);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to get food item options" });
  }
};

export const createOption = async (req: Request, res: Response) => {
  try {
    const foodItemId = Number(req.params.id);
    const { option_type, name, price, included } = req.body;
    if (!Number.isInteger(foodItemId) || foodItemId <= 0) {
      return res.status(400).json({ message: "Invalid food item ID" });
    }
    if (!validOptionTypes.includes(option_type)) {
      return res.status(400).json({ message: "Option type must be side, drink, extra or ingredient"});
    }
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Option name is required" });
    }
    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({ message: "Invalid option price" });
    }
    if (included !== undefined && typeof included !== "boolean") {
      return res.status(400).json({ message: "Included must be true or false" });
    }
    const option = await addFoodItemOption( foodItemId, option_type, name.trim(), price === undefined ? 0 : Number(price), included === undefined ? false : included
    );
    return res.status(201).json({ message: "Food option added successfully", option});
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to add food option" });
  }
};
export const editOption = async (req: Request, res: Response) => {
  try {
    const optionId = Number(req.params.option_id);
    const { option_type, name, price, included, available } = req.body;
    if (!Number.isInteger(optionId) || optionId <= 0) {
      return res.status(400).json({ message: "Invalid option ID" });
    }
    if (!validOptionTypes.includes(option_type)) {
      return res.status(400).json({ message: "Option type must be side, drink, extra or ingredient"});
    }
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Option name is required" });
    }
    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "Invalid option price" });
    }
    if (typeof included !== "boolean" || typeof available !== "boolean") {
      return res.status(400).json({ message: "Included and available must be true or false"});
    }
    const option = await updateFoodItemOption( optionId, option_type, name.trim(), Number(price), included, available
    );
    if (!option) {
      return res.status(404).json({ message: "Food option not found" });
    }
    return res.status(200).json({ message: "Food option updated successfully", option});
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update food option" });
  }
};
export const removeOption = async (req: Request, res: Response) => {
  try {
    const optionId = Number(req.params.option_id);
    if (!Number.isInteger(optionId) || optionId <= 0) {
      return res.status(400).json({ message: "Invalid option ID" });
    }
    const option = await deleteFoodItemOption(optionId);
    if (!option) {
      return res.status(404).json({ message: "Food option not found" });
    }
    return res.status(200).json({ message: "Food option deleted successfully"});
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to delete food option" });
  }
};
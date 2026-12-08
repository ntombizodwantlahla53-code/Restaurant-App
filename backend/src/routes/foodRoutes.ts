import express from "express";
import { getCategories } from "../controllers/foodCategoryController";
import { getItems } from "../controllers/foodItemController";

const router = express.Router();

router.get("/categories", getCategories);
router.get("/items", getItems);

export default router;
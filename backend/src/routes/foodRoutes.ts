import express from "express";
import {getCategories,createCategory,editCategory,removeCategory} from "../controllers/foodCategoryController";
import {getItems,getAllItems,createItem,editItem,removeItem} from "../controllers/foodItemController";
import { adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/categories", getCategories);
router.get("/items", getItems);
router.get("/admin/items", adminOnly, getAllItems);
router.post("/categories", adminOnly, createCategory);
router.put("/categories/:id", adminOnly, editCategory);
router.delete("/categories/:id", adminOnly, removeCategory);
router.post("/items", adminOnly, createItem);
router.put("/items/:id", adminOnly, editItem);
router.delete("/items/:id", adminOnly, removeItem);

export default router;
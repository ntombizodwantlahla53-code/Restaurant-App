import express from "express";
import {getCategories,createCategory,editCategory,removeCategory} from "../controllers/foodCategoryController";
import {getItems,getAllItems,createItem,editItem,removeItem} from "../controllers/foodItemController";
import {getOptions,getAdminOptions,createOption,editOption,removeOption} from "../controllers/foodOptionController";
import { adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/categories", getCategories);
router.post("/categories", adminOnly, createCategory);
router.put("/categories/:id", adminOnly, editCategory);
router.delete("/categories/:id", adminOnly, removeCategory);
router.get("/items", getItems);
router.get("/admin/items", adminOnly, getAllItems);
router.post("/items", adminOnly, createItem);
router.put("/items/:id", adminOnly, editItem);
router.delete("/items/:id", adminOnly, removeItem);
router.get("/items/:id/options", getOptions);
router.get("/admin/items/:id/options", adminOnly, getAdminOptions);
router.post("/items/:id/options", adminOnly, createOption);
router.put("/options/:option_id", adminOnly, editOption);
router.delete("/options/:option_id", adminOnly, removeOption);

export default router;
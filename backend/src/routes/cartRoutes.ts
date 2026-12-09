import express from "express";
import {viewCart,addItemToCart,changeCartItemQuantity,deleteCartItem,deleteCart} from "../controllers/cartController";
import { authOnly } from "../middleware/authMiddleware";

const router = express.Router();

router.use(authOnly);
router.get("/", viewCart);
router.post("/items", addItemToCart);
router.put("/items/:id", changeCartItemQuantity);
router.delete("/items/:id", deleteCartItem);
router.delete("/", deleteCart);

export default router;
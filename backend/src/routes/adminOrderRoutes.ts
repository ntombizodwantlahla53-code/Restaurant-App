import express from "express";
import {getOrders,getOrderDetails,editOrderStatus} from "../controllers/adminOrderController";
import { adminOnly } from "../middleware/authMiddleware";

const router = express.Router();

router.use(adminOnly);

router.get("/", getOrders);
router.get("/:id", getOrderDetails);
router.put("/:id/status", editOrderStatus);

export default router;
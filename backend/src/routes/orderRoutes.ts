import express from "express";
import { checkout, verifyOrderPayment } from "../controllers/orderController";
import { authOnly } from "../middleware/authMiddleware";

const router = express.Router();

router.use(authOnly);

router.post("/checkout", checkout);
router.get("/verify/:reference", verifyOrderPayment);

export default router;
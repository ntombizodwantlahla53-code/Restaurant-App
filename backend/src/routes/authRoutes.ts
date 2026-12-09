import express from "express";
import { register, login } from "../controllers/authController";
import {getProfile, updateProfile} from "../controllers/profileController";
import { authOnly } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", authOnly, getProfile);
router.put("/profile", authOnly, updateProfile);

export default router;
import express from "express";
import { checkFood } from "../controllers/foodController.js";
import protect from "../middleware/auth.js";

const router = express.Router();
router.post("/check", protect, checkFood);

export default router;

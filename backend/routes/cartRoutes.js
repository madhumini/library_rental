
import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  mergeCart
} from "../controllers/cartController.js";

import { protect } from "../middleware/authMiddleware.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = express.Router();

router.post("/", protect, addToCart);
router.get("/", protect, getCart);
router.put("/:itemId", protect, updateCartItem);
router.delete("/:itemId", protect, removeCartItem);

router.post("/merge", protect, mergeCart);

export default router;

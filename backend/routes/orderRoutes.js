
import express from "express";

import {
  checkout,
  getMyOrders,
  getOrderById
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/checkout", protect, checkout);

router.get("/my-orders", protect, getMyOrders);

router.get("/:id", protect, getOrderById);

export default router;

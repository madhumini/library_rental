
import express from "express";

import {
    getAllBooks,
    getBookById,
    createBook,
    uploadBookCover,
    getBookCover,
    updateBook,
    deleteBook,
    getBookRentalFee,
    getBookRentalDays
} from "../controllers/bookController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getAllBooks);
router.get("/rental-fee", getBookRentalFee);
router.get("/rental-days", getBookRentalDays);
router.get("/:id/cover", getBookCover);
router.get("/:id", getBookById);

router.post("/", protect, createBook);

router.post(
    "/:id/cover",
    protect,
    upload.single("cover"),
    uploadBookCover
);

router.put("/:id", protect, updateBook);
router.delete("/:id", protect, deleteBook);

export default router;

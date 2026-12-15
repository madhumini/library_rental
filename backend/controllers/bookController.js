
import mongoose from "mongoose";
import { Readable } from "stream";

import Book from "../models/Book.js";
import { getGridFSBucket } from "../config/gridfs.js";

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


export const getAllBooks = async (req, res) => {

    try {

        const {
            search,
            category,
            format,
            availability = "all",
            page = 1,
            limit = 10
        } = req.query;


        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(currentPage) ||
            !Number.isInteger(pageLimit) ||
            currentPage < 1 ||
            pageLimit < 1 ||
            pageLimit > 100
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters"
            });
        }


        const allowedCategories = [
            "Fiction",
            "Non-Fiction",
            "Academic",
            "Comics"
        ];

        if (
            category &&
            !allowedCategories.includes(category)
        ) {
            return res.status(400).json({
                message: "Invalid book category"
            });
        }


        const allowedFormats = [
            "Hardcover",
            "Paperback",
            "E-Book"
        ];

        if (
            format &&
            !allowedFormats.includes(format)
        ) {
            return res.status(400).json({
                message: "Invalid book format"
            });
        }


        if (!["all", "available"].includes(availability)) {
            return res.status(400).json({
                message: "Invalid availability filter"
            });
        }


        const filter = {};


        if (search && search.trim()) {

            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { author: searchRegex },
                { description: searchRegex }
            ];

        }

        if (category) {
            filter.category = category;
        }

        if (format || availability === "available") {

            const formatFilter = {};

            if (format) {
                formatFilter.format = format;
            }

            if (availability === "available") {
                formatFilter.availableCopies = { $gt: 0 };
            }

            filter.formats = {
                $elemMatch: formatFilter
            };

        }


        const skip = (currentPage - 1) * pageLimit;

        const totalBooks = await Book.countDocuments(filter);

        const books = await Book.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(pageLimit);

        const totalPages = Math.ceil(
            totalBooks / pageLimit
        );

        return res.status(200).json({

            success: true,

            count: books.length,

            totalBooks,

            totalPages,

            currentPage,

            limit: pageLimit,

            books

        });

    } catch (error) {

        return res.status(500).json({

            message: "Failed to retrieve books",

            error: error.message

        });

    }

};

export const getBookById = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({
            book
        });

    } catch (error) {

        return res.status(500).json({
            message: "Failed to retrieve book",
            error: error.message
        });

    }
};

export const createBook = async (req, res) => {

    try {

        const {
            title,
            author,
            description,
            category,
            formats
        } = req.body;

        if (
            !title ||
            !author ||
            !description ||
            !category ||
            !formats
        ) {
            return res.status(400).json({
                message: "Please provide all required book details"
            });
        }

        let parsedFormats;

        try {
            parsedFormats = typeof formats === "string"
                ? JSON.parse(formats)
                : formats;
        } catch {
            return res.status(400).json({
                message: "Invalid formats data"
            });
        }

        if (!Array.isArray(parsedFormats) || parsedFormats.length === 0) {
            return res.status(400).json({
                message: "At least one book format is required"
            });
        }

        const book = await Book.create({
            title,
            author,
            description,
            category,
            formats: parsedFormats
        });

        return res.status(201).json({
            message: "Book created successfully",
            book
        });

    } catch (error) {

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Failed to create book",
            error: error.message
        });

    }
};

export const uploadBookCover = async (req, res) => {

    let uploadedFileId = null;

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select a cover image"
            });
        }

        const bucket = getGridFSBucket();

        const filename =
            `${book._id}-${Date.now()}-${req.file.originalname}`;

        const uploadStream = bucket.openUploadStream(filename, {
            contentType: req.file.mimetype,
            metadata: {
                bookId: book._id,
                originalName: req.file.originalname
            }
        });

        uploadedFileId = uploadStream.id;

        await new Promise((resolve, reject) => {

            uploadStream.on("error", reject);
            uploadStream.on("finish", resolve);

            Readable.from(req.file.buffer).pipe(uploadStream);

        });

        const oldImageId = book.coverImageId;

        book.coverImageId = uploadStream.id;
        book.coverImageContentType = req.file.mimetype;

        await book.save();

        if (oldImageId) {
            try {
                await bucket.delete(oldImageId);
            } catch (deleteError) {
                console.error("Old image cleanup failed:", deleteError);
            }
        }

        return res.status(200).json({
            message: "Book cover uploaded successfully",
            book
        });

    } catch (error) {

        if (uploadedFileId) {
            try {
                await getGridFSBucket().delete(uploadedFileId);
            } catch (cleanupError) {
                console.error("Upload cleanup failed:", cleanupError);
            }
        }

        return res.status(500).json({
            message: "Failed to upload book cover",
            error: error.message
        });

    }
};

export const getBookCover = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book || !book.coverImageId) {
            return res.status(404).json({
                message: "Book cover not found"
            });
        }

        const bucket = getGridFSBucket();

        const files = await bucket.find({
            _id: book.coverImageId
        }).toArray();

        if (files.length === 0) {
            return res.status(404).json({
                message: "Image file not found"
            });
        }

        res.set("Content-Type", files[0].contentType || "image/jpeg");
        res.set("Cache-Control", "public, max-age=86400");

        const downloadStream = bucket.openDownloadStream(
            book.coverImageId
        );

        downloadStream.on("error", (error) => {
            if (!res.headersSent) {
                res.status(500).json({
                    message: "Unable to retrieve image"
                });
            } else {
                res.destroy(error);
            }
        });

        downloadStream.pipe(res);

    } catch (error) {

        return res.status(500).json({
            message: "Failed to retrieve book cover",
            error: error.message
        });

    }
};

export const updateBook = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const allowedFields = [
            "title",
            "author",
            "description",
            "category",
            "formats"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (typeof updates.formats === "string") {
            try {
                updates.formats = JSON.parse(updates.formats);
            } catch {
                return res.status(400).json({
                    message: "Invalid formats data"
                });
            }
        }

        const book = await Book.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({
            message: "Book updated successfully",
            book
        });

    } catch (error) {

        return res.status(400).json({
            message: "Failed to update book",
            error: error.message
        });

    }
};

export const deleteBook = async (req, res) => {

    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid book ID"
            });
        }

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        if (book.coverImageId) {
            try {
                await getGridFSBucket().delete(book.coverImageId);
            } catch (error) {
                console.error("Image deletion failed:", error);
            }
        }

        await book.deleteOne();

        return res.status(200).json({
            message: "Book deleted successfully"
        });

    } catch (error) {

        return res.status(500).json({
            message: "Failed to delete book",
            error: error.message
        });

    }

    
};

export const getBookRentalFee = (req, res) => {
  res.json({
    rentalFee: Number(process.env.RENTAL_FEE) || 100
  });
};
export const getBookRentalDays = (req, res) => {
  res.json({
    rentalDays: Number(process.env.RENTAL_DAYS) || 14
  });
};
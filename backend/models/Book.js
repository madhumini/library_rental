
import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Book title is required"],
            trim: true,
            maxlength: 200
        },

        author: {
            type: String,
            required: [true, "Author is required"],
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Fiction",
                "Non-Fiction",
                "Academic",
                "Comics"
            ]
        },

        formats: [
            {
                format: {
                    type: String,
                    required: true,
                    enum: [
                        "Hardcover",
                        "Paperback",
                        "E-Book"
                    ]
                },

                availableCopies: {
                    type: Number,
                    required: true,
                    min: 0,
                    default: 0
                }
            }
        ],

        coverImageId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        coverImageContentType: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

bookSchema.path("formats").validate(function (formats) {
    const names = formats.map(item => item.format);

    return new Set(names).size === names.length;
}, "Duplicate book formats are not allowed");

bookSchema.index({
    title: "text",
    author: "text",
    description: "text"
});

const Book = mongoose.model("Book", bookSchema);

export default Book;

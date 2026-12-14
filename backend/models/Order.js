
import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true
    },

    title: {
      type: String,
      required: true
    },

    author: {
      type: String,
      required: true
    },

    format: {
      type: String,
      enum: ["Hardcover", "Paperback", "E-Book"],
      required: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    unitRentalFee: {
      type: Number,
      required: true,
      min: 0
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    items: {
      type: [orderItemSchema],
      required: true
    },

    totalQuantity: {
      type: Number,
      required: true
    },

    totalRentalFee: {
      type: Number,
      required: true,
      min: 0
    },

    rentalDate: {
      type: Date,
      required: true
    },

    dueDate: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ["Confirmed", "Returned", "Cancelled"],
      default: "Confirmed"
    },

    paymentMethod: {
      type: String,
      default: "Mock Payment"
    },

    paymentStatus: {
      type: String,
      enum: ["Mock Paid", "Pending"],
      default: "Mock Paid"
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;

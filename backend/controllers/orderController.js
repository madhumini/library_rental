
import mongoose from "mongoose";

import Book from "../models/Book.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { sendRentalConfirmationEmail } from "../services/emailService.js";
const RENTAL_FEE_PER_BOOK = Number(
  process.env.RENTAL_FEE || 100
);

const RENTAL_DURATION_DAYS = Number(process.env.RENTAL_DAYS || 14);


export const checkout = async (req, res) => {
  const session = await mongoose.startSession();

  let createdOrder;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user.id,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error("Your rental cart is empty.");
      }

      const orderItems = [];
      let totalQuantity = 0;
      let totalRentalFee = 0;

      for (const cartItem of cart.items) {
        const book = await Book.findById(cartItem.book).session(session);

        if (!book) {
          throw new Error("A book in your cart no longer exists.");
        }

        const selectedFormat = book.formats.find(
          (format) => format.format === cartItem.format
        );

        if (!selectedFormat) {
          throw new Error(
            `${book.title} is not available in ${cartItem.format} format.`
          );
        }

        if (
          !Number.isInteger(cartItem.quantity) ||
          cartItem.quantity < 1
        ) {
          throw new Error("Invalid rental quantity.");
        }

        if (selectedFormat.availableCopies < cartItem.quantity) {
          throw new Error(
            `Not enough available copies for ${book.title}.`
          );
        }

        const unitRentalFee = RENTAL_FEE_PER_BOOK;
        const subtotal = unitRentalFee * cartItem.quantity;

        orderItems.push({
          book: book._id,
          title: book.title,
          author: book.author,
          format: cartItem.format,
          quantity: cartItem.quantity,
          unitRentalFee,
          subtotal,
        });

        totalQuantity += cartItem.quantity;
        totalRentalFee += subtotal;

        const stockUpdate = await Book.updateOne(
          {
            _id: book._id,
            formats: {
              $elemMatch: {
                format: cartItem.format,
                availableCopies: { $gte: cartItem.quantity },
              },
            },
          },
          {
            $inc: {
              "formats.$.availableCopies": -cartItem.quantity,
            },
          },
          { session }
        );

        if (stockUpdate.modifiedCount !== 1) {
          throw new Error(
            `Could not update available copies for ${book.title}. Please try again.`
          );
        }
      }

      const rentalDate = new Date();
      const dueDate = new Date(rentalDate);
      dueDate.setDate(dueDate.getDate() + RENTAL_DURATION_DAYS);

      const [order] = await Order.create(
        [
          {
            user: req.user.id,
            items: orderItems,
            totalQuantity,
            totalRentalFee,
            rentalDate,
            dueDate,
            status: "Confirmed",
            paymentMethod: "Mock Payment",
            paymentStatus: "Mock Paid",
          },
        ],
        { session }
      );

      createdOrder = order;

      cart.items = [];
      await cart.save({ session });
    });

    let emailSent = false;
    let emailError = null;

    try {
      const user = await User.findById(req.user.id);

      if (!user) {
        throw new Error("User account could not be found.");
      }

      await sendRentalConfirmationEmail(user, createdOrder);
      emailSent = true;
    } catch (error) {
      console.error("Rental confirmation email failed:", error.message);
      emailError = "The order was successful, but the confirmation email could not be sent.";
    }

    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Rental completed successfully. Confirmation email sent."
        : "Rental completed successfully, but the confirmation email could not be sent.",
      emailSent,
      emailError,
      order: createdOrder,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Checkout failed.",
    });
  } finally {
    await session.endSession();
  }
};


export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.id
    })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve orders",
      error: error.message
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve order",
      error: error.message
    });
  }
};

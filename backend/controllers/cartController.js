
import Cart from "../models/Cart.js";
import Book from "../models/Book.js";
import mongoose from "mongoose";


const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: []
    });
  }

  return cart;
};

const validateCartItem = async (bookId, format, quantity) => {
  if (!["Hardcover", "Paperback", "E-Book"].includes(format)) {
    throw new Error("Invalid book format");
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a positive integer");
  }

  if (!mongooseIsValidId(bookId)) {
    throw new Error("Invalid book ID");
  }

  const book = await Book.findById(bookId);

  if (!book) {
    throw new Error("Book not found");
  }

  const selectedFormat = book.formats.find(
    (item) => item.format === format
  );

  if (!selectedFormat) {
    throw new Error("Selected format is not available for this book");
  }

  if (quantity > selectedFormat.availableCopies) {
    throw new Error(
      `Only ${selectedFormat.availableCopies} copies are available`
    );
  }

  return selectedFormat;
};



const mongooseIsValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

export const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);

    await cart.populate(
      "items.book",
      "title author category formats coverImageId coverImageContentType"
    );

    res.status(200).json({
      success: true,
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { bookId, format, quantity = 1 } = req.body;

    if (!bookId || !format) {
      return res.status(400).json({
        success: false,
        message: "Book ID and format are required"
      });
    }

    await validateCartItem(bookId, format, quantity);

    const cart = await getOrCreateCart(req.user.id);

    const existingItem = cart.items.find(
      (item) =>
        item.book.toString() === bookId &&
        item.format === format
    );

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    const book = await Book.findById(bookId);

    const selectedFormat = book.formats.find(
      (item) => item.format === format
    );

    if (newQuantity > selectedFormat.availableCopies) {
      return res.status(400).json({
        success: false,
        message: `Only ${selectedFormat.availableCopies} copies are available`
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        book: bookId,
        format,
        quantity,
        user: req.user.id
      });
    }

    await cart.save();

    await cart.populate(
      "items.book",
      "title author category formats coverImageId coverImageContentType"
    );

    res.status(200).json({
      success: true,
      message: "Book added to cart",
      cart
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { bookId, format } = req.params;
    console.log("Params:", req.params);
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    await validateCartItem(bookId, format, quantity);

    const cart = await getOrCreateCart(req.user.id);

    const item = cart.items.find(
      (item) =>
        item.book.toString() === bookId &&
        item.format === format
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found"
      });
    }

    item.quantity = quantity;

    await cart.save();

    await cart.populate(
      "items.book",
      "title author category formats coverImageId coverImageContentType"
    );

    res.status(200).json({
      success: true,
      message: "Cart quantity updated",
      cart
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await getOrCreateCart(req.user.id);

    const originalLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) => item._id.toString() !== itemId
    );

    if (cart.items.length === originalLength) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found"
      });
    }

    await cart.save();

    await cart.populate(
      "items.book",
      "title author category formats coverImageId coverImageContentType"
    );

    res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const mergeCart = async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart items"
      });
    }

    const cart = await getOrCreateCart(req.user.id);

    for (const guestItem of items) {
      const { bookId, format, quantity } = guestItem;

      try {
        await validateCartItem(bookId, format, quantity);

        const book = await Book.findById(bookId);

        const selectedFormat = book.formats.find(
          (item) => item.format === format
        );

        const existingItem = cart.items.find(
          (item) =>
            item.book.toString() === bookId &&
            item.format === format
        );

        const newQuantity = existingItem
          ? existingItem.quantity + quantity
          : quantity;

        if (newQuantity > selectedFormat.availableCopies) {
          continue;
        }

        if (existingItem) {
          existingItem.quantity = newQuantity;
        } else {
          cart.items.push({
            book: bookId,
            format,
            quantity
          });
        }
      } catch {
        continue;
      }
    }

    await cart.save();

    await cart.populate(
      "items.book",
      "title author category formats coverImageId coverImageContentType"
    );

    res.status(200).json({
      success: true,
      message: "Guest cart merged successfully",
      cart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

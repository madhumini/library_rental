
import { useCart } from "../context/CartContext";

function CartItem({ item }) {
  const {
    updateQuantity,
    removeFromCart
  } = useCart();

  const book = item.book;

  if (!book) {
    return null;
  }

  const formatDetails = book.formats?.find(
    (format) => format.format === item.format
  );

  const availableCopies =
    formatDetails?.availableCopies ?? 0;

  const handleQuantityChange = async (newQuantity) => {
    try {
      await updateQuantity(
        item.bookId,
        item.format,
        newQuantity
      );
    } catch (error) {
      alert(
        error.response?.data?.message || error.message
      );
    }
  };

  const handleRemove = async () => {
    try {
      await removeFromCart(
        item.bookId,
        item.format
      );
    } catch (error) {
      alert(
        error.response?.data?.message || error.message
      );
    }
  };

  return (
    <div className="cart-item">

      <img
        src={`http://localhost:5000/api/books/${book._id}/cover`}
        alt={book.title}
        className="cart-item-image"
      />

      <div className="cart-item-info">

        <h3>{book.title}</h3>

        <p>Author: {book.author}</p>

        <p>Format: {item.format}</p>

        <p>
          Available copies: {availableCopies}
        </p>

        <div className="quantity-controls">

          <button
            onClick={() =>
              handleQuantityChange(item.quantity - 1)
            }
            disabled={item.quantity <= 1}
          >
            -
          </button>

          <span>{item.quantity}</span>

          <button
            onClick={() =>
              handleQuantityChange(item.quantity + 1)
            }
            disabled={item.quantity >= availableCopies}
          >
            +
          </button>

        </div>

        <button
          className="remove-button"
          onClick={handleRemove}
        >
          Remove
        </button>

      </div>
    </div>
  );
}

export default CartItem;

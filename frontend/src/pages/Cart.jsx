
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const Cart = () => {
  const {
    cartItems,
    loadingCart,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (loadingCart) {
    return <p className="page-message">Loading cart...</p>;
  }

  const totalBooks = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="container">
      <h1>My Rental Cart</h1>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <h3>Your cart is empty.</h3>
          <Link to="/" className="btn btn-primary">
            Browse Books
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {cartItems.map((item) => {
              const book = item.book;

              return (
                <div
                  className="cart-item"
                  key={item._id || `${book._id}-${item.format}`}
                >
                  <img
                    src={`http://localhost:5000/api/books/${book._id}/cover`}
                    alt={book.title}
                    className="cart-image"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder-book.png";
                    }}
                  />

                  <div className="cart-item-info">
                    <h3>{book.title}</h3>
                    <p>By {book.author}</p>
                    <p>Format: {item.format}</p>
                    <p>
                      Available copies:{" "}
                      {book.formats?.find(
                        (f) => f.format === item.format
                      )?.availableCopies ?? "Check availability at checkout"}
                    </p>
                  </div>

                  <div className="cart-actions">
                    <label>Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (Number.isInteger(value) && value >= 1) {
                          updateQuantity(item, value);
                        }
                      }}
                    />

                    <button
                      className="btn btn-danger"
                      onClick={() => removeFromCart(item)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary">
            <h3>Rental Summary</h3>
            <p>Total books: {totalBooks}</p>
            <p>Rental period: 14 days</p>

            <p>
              Rental fee is calculated at checkout.
            </p>

            <Link to="/checkout" className="btn btn-primary">
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;

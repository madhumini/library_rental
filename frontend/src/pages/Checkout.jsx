
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const RENTAL_FEE_PER_BOOK = 100;

const Checkout = () => {
  const { cartItems, clearCartState, loadCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalFee = totalQuantity * RENTAL_FEE_PER_BOOK;

  const handleCheckout = async () => {
    setError("");

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: "/checkout" },
      });
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/orders/checkout");

      if (!response.data.success) {
        throw new Error(response.data.message || "Checkout failed.");
      }

      await clearCartState();
      localStorage.removeItem("guestCart");

      await loadCart();

      navigate(`/orders/${response.data.order._id}`, {
        state: {
          message: response.data.message,
          emailSent: response.data.emailSent,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to complete checkout."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container">
        <h1>Checkout</h1>
        <p>Please log in before completing your rental.</p>
        <Link
          to="/login"
          state={{ from: "/checkout" }}
          className="btn btn-primary"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Checkout</h1>

      {error && <div className="error-message">{error}</div>}

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your rental cart is empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="checkout-card">
          <h3>Customer Details</h3>
          <p>Name: {user?.name}</p>
          <p>Email: {user?.email}</p>

          <h3>Rental Summary</h3>

          {cartItems.map((item) => (
            <div
              className="checkout-item"
              key={item._id || `${item.book._id}-${item.format}`}
            >
              <span>{item.book.title}</span>
              <span>{item.format}</span>
              <span>Quantity: {item.quantity}</span>
              <span>
                Rs. {(item.quantity * RENTAL_FEE_PER_BOOK).toFixed(2)}
              </span>
            </div>
          ))}

          <hr />

          <p>Total books: {totalQuantity}</p>
          <p>Rental period: 14 days</p>
          <h2>Total: Rs. {totalFee.toFixed(2)}</h2>

          <p className="info-message">
            This assignment uses mock payment. No real payment will be
            processed. A rental confirmation email will be sent after
            successful checkout.
          </p>

          <button
            className="btn btn-primary"
            onClick={handleCheckout}
            disabled={loading}
          >
            {loading ? "Processing..." : "Confirm Rental"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Checkout;


import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const Checkout = () => {
  const { cartItems, clearCartState, loadCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fee, setFee] = useState(null);
  const [days, setDays] = useState(null);
  const [feeLoading, setFeeLoading] = useState(true);
  const [error, setError] = useState("");

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  useEffect(() => {
    const fetchRentalFee = async () => {
      try {
        const response = await api.get("/books/rental-fee");
        const daysResponse = await api.get("/books/rental-days");

        setFee(Number(response.data.rentalFee));
        setDays(Number(daysResponse.data.rentalDays));
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to fetch rental data."
        );
      } finally {
        setFeeLoading(false);
      }
    };

    fetchRentalFee();
  }, []);

  const totalFee = totalQuantity * (fee ?? 0);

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
                Rs. {feeLoading
                  ? "Loading..."
                  : (item.quantity * (fee ?? 0)).toFixed(2)}
              </span>
            </div>
          ))}

          <hr />

          <p>Total books: {totalQuantity}</p>
          <p>Rental period: {days} days</p>

          <h2>
            Total: Rs. {feeLoading ? "Loading..." : totalFee.toFixed(2)}
          </h2>

          <p className="info-message">
            This app uses mock payment. No real payment will be
            processed. A rental confirmation email will be sent after
            successful checkout.
          </p>

          <button
            className="btn btn-primary"
            onClick={handleCheckout}
            disabled={loading || feeLoading || fee === null}
          >
            {loading ? "Processing..." : "Confirm Rental"}
          </button>
        </div>
      )}
    </div>
  );
};

export default Checkout;

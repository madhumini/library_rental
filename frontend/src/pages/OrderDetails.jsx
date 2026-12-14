
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import api from "../services/api";

const OrderDetails = () => {
  const { id } = useParams();
  const location = useLocation();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((response) => {
        setOrder(response.data.order || response.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.message || "Unable to load order."
        );
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="page-message">Loading order...</p>;
  if (error) return <p className="error-message">{error}</p>;
  if (!order) return <p>Order not found.</p>;

  const emailSent = location.state?.emailSent;

  return (
    <div className="container">
      <div className="order-confirmation">
        <h1>Rental Confirmed!</h1>

        <p>Your rental order has been created successfully.</p>

        <p><strong>Order ID:</strong> {order._id}</p>
        <p>
          <strong>Rental Date:</strong>{" "}
          {new Date(order.rentalDate).toLocaleDateString()}
        </p>
        <p>
          <strong>Due Date:</strong>{" "}
          {new Date(order.dueDate).toLocaleDateString()}
        </p>
        <p><strong>Status:</strong> {order.status}</p>

        <h3>Rented Books</h3>

        {order.items.map((item, index) => (
          <div key={index} className="checkout-item">
            <span>{item.title}</span>
            <span>{item.format}</span>
            <span>Quantity: {item.quantity}</span>
            <span>Rs. {Number(item.subtotal).toFixed(2)}</span>
          </div>
        ))}

        <h2>
          Total Rental Fee: Rs.{" "}
          {Number(order.totalRentalFee).toFixed(2)}
        </h2>

        {emailSent === true && (
          <p className="success-message">
            Rental confirmation email sent successfully.
          </p>
        )}

        {emailSent === false && (
          <p className="info-message">
            Your order is confirmed, but the email could not be sent.
          </p>
        )}

        <Link to="/" className="btn btn-primary">
          Continue Browsing
        </Link>
      </div>
    </div>
  );
};

export default OrderDetails;

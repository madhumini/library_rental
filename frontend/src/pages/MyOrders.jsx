
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/my-orders");

        setOrders(response.data.orders || []);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to retrieve your orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <p>Loading your orders...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="my-orders-container">

      <h1>My Rental Orders</h1>

      {orders.length === 0 ? (
        <div>
          <h3>You have no rental orders yet.</h3>

          <Link to="/">
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="orders-list">

          {orders.map((order) => (
            <div key={order._id} className="order-card">

              <h3>Order #{order._id}</h3>

              <p>
                Order Date:{" "}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>

              <p>
                Due Date:{" "}
                {new Date(order.dueDate).toLocaleDateString()}
              </p>

              <p>
                Total Books: {order.totalQuantity}
              </p>

              <p>
                Total Fee: LKR {order.totalRentalFee.toFixed(2)}
              </p>

              <p>Status: {order.status}</p>

              <Link to={`/orders/${order._id}`}>
                View Order
              </Link>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyOrders;

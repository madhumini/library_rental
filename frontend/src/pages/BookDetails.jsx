
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";

const BookDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [format, setFormat] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await api.get(`/books/${id}`);
        const data = response.data.book || response.data;

        setBook(data);

        const firstAvailable = data.formats?.find(
          (item) => item.availableCopies > 0
        );

        if (firstAvailable) {
          setFormat(firstAvailable.format);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load book."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const selectedFormat = book?.formats?.find(
    (item) => item.format === format
  );

  const handleAddToCart = async () => {
    setMessage("");
    setError("");

    if (!selectedFormat || selectedFormat.availableCopies < 1) {
      setError("This format is currently unavailable.");
      return;
    }

    if (quantity > selectedFormat.availableCopies) {
      setError("Requested quantity exceeds available copies.");
      return;
    }

    try {
      await addToCart(book, format, quantity);
      setMessage("Book added to your rental cart.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add book to cart."
      );
    }
  };

  if (loading) return <p className="page-message">Loading book...</p>;
  if (error && !book) return <p className="error-message">{error}</p>;
  if (!book) return <p className="page-message">Book not found.</p>;

  return (
    <div className="container">
      <div className="details-layout">
        <img
          src={`http://localhost:5000/api/books/${book._id}/cover`}
          alt={book.title}
          className="details-cover"
          onError={(e) => {
            e.currentTarget.src = "/placeholder-book.png";
          }}
        />

        <div className="details-content">
          <span className="category">{book.category}</span>

          <h1>{book.title}</h1>
          <h3>By {book.author}</h3>

          <p>{book.description}</p>

          <h3>Available Formats</h3>

          {book.formats?.map((item) => (
            <div className="format-option" key={item.format}>
              <label>
                <input
                  type="radio"
                  name="format"
                  value={item.format}
                  checked={format === item.format}
                  onChange={(e) => {
                    setFormat(e.target.value);
                    setQuantity(1);
                  }}
                  disabled={item.availableCopies < 1}
                />
                {item.format} – {item.availableCopies} available
              </label>
            </div>
          ))}

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            max={selectedFormat?.availableCopies || 1}
            value={quantity}
            onChange={(e) => {
              setQuantity(Number(e.target.value));
            }}
            disabled={!selectedFormat || selectedFormat.availableCopies < 1}
          />

          {error && <p className="error-message">{error}</p>}
          {message && <p className="success-message">{message}</p>}

          <button
            className="btn btn-primary"
            onClick={handleAddToCart}
            disabled={!selectedFormat || selectedFormat.availableCopies < 1}
          >
            Add to Cart
          </button>

          <Link to="/cart" className="btn btn-secondary">
            View Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;

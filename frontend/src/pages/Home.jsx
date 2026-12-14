
import { useEffect, useState } from "react";
import BookCard from "../components/BookCard";
import api from "../services/api";

const Home = () => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState("");
  const [availability, setAvailability] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks();
    }, 400);

    return () => clearTimeout(timer);
  }, [search, category, format, availability, page]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/books", {
        params: {
          search,
          category,
          format,
          availability,
          page,
          limit: 10,
        },
      });

      setBooks(response.data.books || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load books."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setFormat("");
    setAvailability("all");
    setPage(1);
  };

  return (
    <div className="container">
      <section className="catalog-header">
        <h1>Explore Our Book Collection</h1>
        <p>Find your favourite books and rent them easily.</p>
      </section>

      <section className="filter-panel">
        <input
          type="text"
          placeholder="Search by title, author or description..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          <option value="Fiction">Fiction</option>
          <option value="Non-Fiction">Non-Fiction</option>
          <option value="Academic">Academic</option>
          <option value="Comics">Comics</option>
        </select>

        <select
          value={format}
          onChange={(e) => {
            setFormat(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Formats</option>
          <option value="Hardcover">Hardcover</option>
          <option value="Paperback">Paperback</option>
          <option value="E-Book">E-Book</option>
        </select>

        <select
          value={availability}
          onChange={(e) => {
            setAvailability(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Books</option>
          <option value="available">Available Only</option>
        </select>

        <button className="btn btn-secondary" onClick={resetFilters}>
          Reset
        </button>
      </section>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p className="page-message">Loading books...</p>
      ) : books.length === 0 ? (
        <p className="page-message">No books found.</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard key={book._id} book={book} />
          ))}
        </div>
      )}

      <div className="pagination">
        <button
          className="btn btn-secondary"
          disabled={page <= 1}
          onClick={() => setPage((current) => current - 1)}
        >
          Previous
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button
          className="btn btn-secondary"
          disabled={page >= totalPages}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Home;

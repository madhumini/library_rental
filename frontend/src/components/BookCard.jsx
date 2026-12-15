
import { Link } from "react-router-dom";

const BookCard = ({ book }) => {
    const totalCopies = book.formats?.reduce(
        (total, format) => total + format.availableCopies,
        0
    ) || 0;

    return (
        <div className="book-card">
            {book.coverImageId ?
                <img
                    src={`http://localhost:5000/api/books/${book._id}/cover`}
                    alt={book.title}
                    className="book-cover"
                    onError={(e) => {
                        e.currentTarget.src = "/placeholder-book.png";
                    }}
                />
                : <img src="/placeholder-book.png" className="book-cover" />}

            <div className="book-card-content">
                <span className="category">{book.category}</span>

                <h3>{book.title}</h3>
                <p className="author">By {book.author}</p>

                <p>
                    {totalCopies > 0
                        ? `${totalCopies} copies available`
                        : "Currently unavailable"}
                </p>

                <Link to={`/books/${book._id}`} className="btn btn-primary">
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default BookCard;

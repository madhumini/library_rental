
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useEffect } from "react";
const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  // useEffect(() => {
  //   loadCart();
  // }, []);
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Library Rental
      </Link>

      <div className="nav-links">
        <Link to="/">Books</Link>

        <Link to="/cart">
          Cart ({cartCount})
        </Link>

        {isAuthenticated ? (
          <>
            <span className="welcome">
              Hello, {user?.name}
            </span>

            <button
              className="btn btn-small"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

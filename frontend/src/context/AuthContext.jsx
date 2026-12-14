
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((response) => {
        setUser(response.data.user || response.data);
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  };

const login = async (email, password) => {
  // Step 1: Authenticate user
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  const token = response.data.token;

  if (!token) {
    throw new Error("Login response did not contain a token.");
  }

  // Step 2: Save authentication details
  localStorage.setItem("token", token);
  setUser(response.data.user);

  // Step 3: Merge guest cart
  const guestCart =
    JSON.parse(localStorage.getItem("guestCart")) || [];

  try {
    for (const item of guestCart) {
      await api.post("/cart", {
        bookId: item.book._id,
        format: item.format,
        quantity: item.quantity,
      });
    }

    localStorage.removeItem("guestCart");

   

  } catch (error) {
    console.error("Cart merge error:", error.response?.data || error);

    throw new Error(
      "Login successful, but cart synchronization failed. Your guest cart has been retained."
    );
  }

  return response.data;
};

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

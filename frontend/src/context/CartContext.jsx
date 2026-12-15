
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const getGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem("guestCart")) || [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(false);

  const saveGuestCart = (items) => {
    localStorage.setItem("guestCart", JSON.stringify(items));
    setCartItems(items);
  };

  const loadCart = async (forceAuthenticated = false) => {
    if (!isAuthenticated && !forceAuthenticated) {
      setCartItems(getGuestCart());
      return;
    }

    setLoadingCart(true);

    try {
      const response = await api.get("/cart");

      setCartItems(response.data.cart.items || []);

      console.log("Cart loaded:", response.data.cart.items);
    } catch (error) {
      console.error("Unable to load cart:", error);
    } finally {
      setLoadingCart(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    } else {
      const guestCart =
        JSON.parse(localStorage.getItem("guestCart")) || [];

      setCartItems(guestCart);
    }
  }, [isAuthenticated]);

  const addToCart = async (book, format, quantity) => {
    if (isAuthenticated) {

      await api.post("/cart", {
        bookId: book._id,
        format,
        quantity
      });
    } else {

      const guestCart =
        JSON.parse(localStorage.getItem("guestCart")) || [];

      const existingItem = guestCart.find(
        item =>
          item.book._id === book._id &&
          item.format === format
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        guestCart.push({
          book,
          format,
          quantity
        });
      }

      localStorage.setItem(
        "guestCart",
        JSON.stringify(guestCart)
      );
    }

    await loadCart();
  };

  const updateQuantity = async (item, quantity) => {
    if (quantity < 1) return;

    if (!isAuthenticated) {
      const items = getGuestCart().map((cartItem) =>
        cartItem.book._id === item.book._id &&
          cartItem.format === item.format
          ? { ...cartItem, quantity }
          : cartItem
      );

      saveGuestCart(items);
      return;
    }

    await api.put(`/cart/${item.book._id}/${item.format}`, {
      quantity,
    });
    await loadCart();
  };

  const removeFromCart = async (item) => {
    if (!isAuthenticated) {
      const items = getGuestCart().filter(
        (cartItem) =>
          !(
            cartItem.book._id === item.book._id &&
            cartItem.format === item.format
          )
      );

      saveGuestCart(items);
      return;
    }

    await api.delete(`/cart/${item._id}`, {
      params: { format: item.format }
    });
    await loadCart();
  };

  const clearCartState = () => {
    setCartItems([]);
    localStorage.removeItem("guestCart");
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        loadingCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        loadCart,
        clearCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

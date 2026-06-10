import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext.tsx";

export interface CartItem {
  product: {
    id: string;
    _id?: string;
    name: string;
    description: string;
    category: string;
    monthlyRent: number;
    securityDeposit: number;
    tenureOptions: number[];
    image: string;
  };
  tenure: number;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  totalMonthlyRent: number;
  totalSecurityDeposit: number;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, tenure: number, quantity: number) => Promise<void>;
  updateItem: (productId: string, tenure: number, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Auto-fetch cart when token is present
  useEffect(() => {
    if (token && user) {
      fetchCart();
    } else {
      setCartItems([]);
    }
  }, [token, user]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/cart");
      // Map product keys nicely
      const items = (res.data.items || []).map((item: any) => ({
        product: {
          id: item.product._id || item.product.id,
          name: item.product.name,
          description: item.product.description,
          category: item.product.category,
          monthlyRent: Number(item.product.monthlyRent),
          securityDeposit: Number(item.product.securityDeposit),
          tenureOptions: item.product.tenureOptions,
          image: item.product.image
        },
        tenure: Number(item.tenure),
        quantity: Number(item.quantity)
      }));
      setCartItems(items);
    } catch (err) {
      console.error("Fetch cart state error:", err);
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (productId: string, tenure: number, quantity: number) => {
    try {
      await axios.post("/api/cart", { productId, tenure, quantity });
      await fetchCart();
    } catch (err) {
      console.error("Add item cart failure:", err);
      throw err;
    }
  };

  const updateItem = async (productId: string, tenure: number, quantity: number) => {
    try {
      await axios.put("/api/cart", { productId, tenure, quantity });
      await fetchCart();
    } catch (err) {
      console.error("Update item cart failure:", err);
      throw err;
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await axios.delete(`/api/cart/${productId}`);
      await fetchCart();
    } catch (err) {
      console.error("Remove item cart failure:", err);
      throw err;
    }
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Computations
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const totalMonthlyRent = cartItems.reduce((sum, item) => sum + (item.product.monthlyRent * item.quantity), 0);
  const totalSecurityDeposit = cartItems.reduce((sum, item) => sum + (item.product.securityDeposit * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      cartCount,
      totalMonthlyRent,
      totalSecurityDeposit,
      loading,
      fetchCart,
      addItem,
      updateItem,
      removeItem,
      clearCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be defined within a CartProvider");
  }
  return context;
};

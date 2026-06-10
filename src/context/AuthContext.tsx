import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: "user" | "admin";
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { name: string; email: string; passwordHash?: string; password?: string; phone: string; address?: string; role?: string }) => Promise<User>;
  logout: () => void;
  updateUserContext: (updates: Partial<User>) => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("rentease_token"));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Apply default authorization header
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common["Authorization"];
  }

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get("/api/auth/profile");
        setUser(res.data);
      } catch (err: any) {
        console.error("Token session loads error:", err);
        logout();
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      const { token: userToken, user: userData } = res.data;

      localStorage.setItem("rentease_token", userToken);
      setToken(userToken);
      setUser(userData);
      axios.defaults.headers.common["Authorization"] = `Bearer ${userToken}`;
      return userData;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Invalid credentials. Please attempt again.";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any): Promise<User> => {
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/register", data);
      const { token: userToken, user: userData } = res.data;

      localStorage.setItem("rentease_token", userToken);
      setToken(userToken);
      setUser(userData);
      axios.defaults.headers.common["Authorization"] = `Bearer ${userToken}`;
      return userData;
    } catch (err: any) {
      const msg = err.response?.data?.message || "Registration error occurred.";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("rentease_token");
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
  };

  const updateUserContext = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ token, user, loading, error, login, register, logout, updateUserContext, clearError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be defined within an AuthProvider");
  }
  return context;
};

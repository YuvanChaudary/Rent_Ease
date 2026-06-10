import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import { CartProvider } from "./context/CartContext.tsx";

// Pages import
import { Home } from "./pages/Home.tsx";
import { Login } from "./pages/Login.tsx";
import { Register } from "./pages/Register.tsx";
import { ProductDetails } from "./pages/ProductDetails.tsx";
import { CartPage } from "./pages/CartPage.tsx";
import { CheckoutPage } from "./pages/CheckoutPage.tsx";
import { RentalsPage } from "./pages/RentalsPage.tsx";
import { MaintenancePage } from "./pages/MaintenancePage.tsx";

// Admin Pages import
import { AdminDashboard } from "./pages/AdminDashboard.tsx";
import { AdminInventory } from "./pages/AdminInventory.tsx";
import { AdminRentals } from "./pages/AdminRentals.tsx";
import { AdminMaintenance } from "./pages/AdminMaintenance.tsx";
import { AdminUsers } from "./pages/AdminUsers.tsx";

// Protected Route Wrap helper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="h-10 w-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-slate-500 mt-2">Checking secure credentials...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Admin Route Wrap helper
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-55 flex flex-col items-center justify-center font-sans">
        <div className="h-10 w-10 border-4 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-slate-500 mt-2">Authenticating admin profile...</p>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Public catalog store pathways */}
            <Route path="/" element={<Home />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Customer portal pathways */}
            <Route 
              path="/cart" 
              element={
                <ProtectedRoute>
                  <CartPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/checkout" 
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/rentals" 
              element={
                <ProtectedRoute>
                  <RentalsPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/maintenance" 
              element={
                <ProtectedRoute>
                  <MaintenancePage />
                </ProtectedRoute>
              } 
            />

            {/* Backoffice Admin HQ pathways */}
            <Route 
              path="/admin" 
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              } 
            />
            <Route 
              path="/admin/inventory" 
              element={
                <AdminRoute>
                  <AdminInventory />
                </AdminRoute>
              } 
            />
            <Route 
              path="/admin/rentals" 
              element={
                <AdminRoute>
                  <AdminRentals />
                </AdminRoute>
              } 
            />
            <Route 
              path="/admin/maintenance" 
              element={
                <AdminRoute>
                  <AdminMaintenance />
                </AdminRoute>
              } 
            />
            <Route 
              path="/admin/users" 
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              } 
            />

            {/* Fallback to catalog root */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

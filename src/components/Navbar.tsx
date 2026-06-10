import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, LogOut, Shield, Wrench, PackageCheck, User2, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";
import { useCart } from "../context/CartContext.tsx";

interface NavbarProps {
  onMobileMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMobileMenuToggle }) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left: Brand Name */}
        <div className="flex items-center gap-3">
          {onMobileMenuToggle && (
            <button
              onClick={onMobileMenuToggle}
              className="lg:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition"
              aria-label="Toggle Menu"
            >
              <Menu size={20} />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-700 bg-clip-text text-transparent tracking-tight">
              RentEase
            </span>
            <span className="hidden sm:inline-block border border-slate-200 text-[10px] font-semibold text-slate-500 uppercase px-1.5 py-0.2 rounded-full bg-slate-50">
              Rent & Save
            </span>
          </Link>
        </div>

        {/* Right Nav Menu items */}
        <div className="flex items-center gap-3 sm:gap-4 font-sans text-sm">
          {user ? (
            <>
              {/* If User is Admin: display Admin Access Button */}
              {user.role === "admin" ? (
                <Link
                  id="nav-admin"
                  to="/admin"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg font-medium transition"
                >
                  <Shield size={15} />
                  <span className="hidden md:inline">Admin Panel</span>
                </Link>
              ) : (
                <>
                  {/* Standard user navigation quick links */}
                  <Link
                    id="nav-rentals"
                    to="/rentals"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 transition"
                  >
                    <PackageCheck size={16} />
                    <span className="hidden md:inline">My Rentals</span>
                  </Link>
                  <Link
                    id="nav-maintenance"
                    to="/maintenance"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-50 transition"
                  >
                    <Wrench size={16} />
                    <span className="hidden md:inline">Maintenance</span>
                  </Link>
                </>
              )}

              {/* Shopping Cart button */}
              {user.role !== "admin" && (
                <Link
                  id="nav-cart"
                  to="/cart"
                  className="relative p-2 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                >
                  <ShoppingCart size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-bounce">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* User profile brief */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-xs font-semibold text-slate-800">{user.name}</span>
                  <span className="text-[10px] text-slate-400 capitalize">{user.role} Account</span>
                </div>
                <div className="bg-slate-100 rounded-full p-1.5 text-slate-600">
                  <User2 size={16} />
                </div>
              </div>

              {/* Sign out */}
              <button
                id="btn-logout"
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                title="logout"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                id="nav-login"
                to="/login"
                className="px-4 py-1.5 text-slate-600 hover:text-slate-900 font-medium transition"
              >
                Sign In
              </Link>
              <Link
                id="nav-register"
                to="/register"
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-sm transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
};

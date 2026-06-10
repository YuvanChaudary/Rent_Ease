import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, ShoppingBag, ArrowRight, ShieldAlert } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { useCart } from "../context/CartContext.tsx";

export const CartPage: React.FC = () => {
  const { cartItems, removeItem, updateItem, totalMonthlyRent, totalSecurityDeposit, loading } = useCart();
  const navigate = useNavigate();

  const handleQuantityChange = async (productId: string, tenure: number, newQty: number) => {
    if (newQty <= 0) {
      await removeItem(productId);
    } else {
      await updateItem(productId, tenure, newQty);
    }
  };

  const handleTenureChange = async (productId: string, newTenure: number, qty: number) => {
    await updateItem(productId, newTenure, qty);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">My Shopping Cart</h1>
        <p className="text-xs text-slate-500 mb-6">Review your monthly subscription configs before checking out</p>

        {loading && cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-2">
            <div className="h-8 w-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs text-slate-400 font-semibold">Updating cart state...</span>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-lg mx-auto flex flex-col items-center shadow-sm">
            <ShoppingBag size={48} className="text-slate-300 mb-3 animate-pulse" />
            <h2 className="text-lg font-extrabold text-slate-800">Your cart is empty</h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Looks like you haven't configured any furniture or smart appliances for lease yet. Explore our category catalogs to get started.
            </p>
            <Link
              id="btn-cart-empty-shop"
              to="/"
              className="mt-6 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Cart items table */}
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => {
                const prodId = item.product.id || item.product._id || "";
                return (
                  <div
                    key={prodId}
                    id={`cart-item-${prodId}`}
                    className="bg-white border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
                  >
                    
                    {/* Part 1: Product info */}
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-800 leading-snug line-clamp-1">
                          {item.product.name}
                        </h3>
                        <span className="text-[10px] text-slate-400 font-semibold capitalize block">Category: {item.product.category}</span>
                      </div>
                    </div>

                    {/* Part 2: Interactive selectors */}
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                      
                      {/* Tenure Selector Option */}
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Lease Tenure</span>
                        <select
                          id={`tenure-select-${prodId}`}
                          value={item.tenure}
                          onChange={(e) => handleTenureChange(prodId, Number(e.target.value), item.quantity)}
                          className="text-xs font-semibold py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          {item.product.tenureOptions.map(opt => (
                            <option key={opt} value={opt}>{opt} Months</option>
                          ))}
                        </select>
                      </div>

                      {/* Quantity counter */}
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Lease Qty</span>
                        <div className="flex items-center border border-slate-200 rounded-lg bg-slate-55 overflow-hidden">
                          <button
                            id={`qty-dec-${prodId}`}
                            onClick={() => handleQuantityChange(prodId, item.tenure, item.quantity - 1)}
                            className="p-1 px-2 text-xs font-semibold hover:bg-slate-100 text-slate-500 transition"
                          >
                            -
                          </button>
                          <span className="px-2.5 text-xs font-bold text-slate-800">{item.quantity}</span>
                          <button
                            id={`qty-inc-${prodId}`}
                            onClick={() => handleQuantityChange(prodId, item.tenure, item.quantity + 1)}
                            className="p-1 px-2 text-xs font-semibold hover:bg-slate-100 text-slate-500 transition"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Pricings */}
                      <div className="flex flex-col text-right">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Total Rent</span>
                        <span className="text-sm font-bold text-emerald-700">${item.product.monthlyRent * item.quantity}/mo</span>
                      </div>

                      {/* Delete */}
                      <button
                        id={`btn-remove-${prodId}`}
                        onClick={() => removeItem(prodId)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Remove product"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>

                  </div>
                );
              })}
            </div>

            {/* Right Column: Order summary totals */}
            <div className="lg:col-span-4 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-50 pb-3">Subscription Billing Summary</h2>

              <div className="space-y-4 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Total Monthly Rental (Reoccurring)</span>
                  <span className="font-semibold text-slate-800">${totalMonthlyRent}/mo</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Fully Refundable Deposit</span>
                  <span className="font-semibold text-slate-800">${totalSecurityDeposit}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Standard Shipping & Logistics Setup</span>
                  <span className="font-semibold text-emerald-600 uppercase tracking-wider">Free promotion</span>
                </div>

                <div className="border-t border-slate-100 pt-3 flex justify-between text-slate-900 font-bold text-sm">
                  <span>Total First Month Due Now</span>
                  <span className="text-emerald-700 font-black">${totalMonthlyRent + totalSecurityDeposit}</span>
                </div>
              </div>

              {/* Informative Security Disclaimer */}
              <div className="bg-slate-50 rounded-2xl p-4 text-[10px] text-slate-500 leading-relaxed border border-slate-100/60 font-sans">
                <p>
                  <strong>Note:</strong> Security deposits are securely held in escrow and returned completely to your source account within 48 hours of subscription termination and return verification check.
                </p>
              </div>

              {/* Place Order flow redirect */}
              <button
                id="btn-checkout-redirect"
                onClick={() => navigate("/checkout")}
                className="w-full flex items-center justify-center gap-1.5 py-3 px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition"
              >
                <span>Proceed To Delivery Checkout</span>
                <ArrowRight size={14} />
              </button>

            </div>

          </div>
        )}
      </main>
    </div>
  );
};

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, ChevronLeft, Calendar, MapPin, AlertCircle, HelpCircle } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { useAuth } from "../context/AuthContext.tsx";
import { useCart } from "../context/CartContext.tsx";

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { cartItems, totalMonthlyRent, totalSecurityDeposit, clearCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState(user?.address || "");
  const [deliveryDate, setDeliveryDate] = useState(() => {
    // Default delivery date to 3 days in the future
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!address) {
      setError("Please supply a valid physical delivery shipping address.");
      return;
    }

    if (!deliveryDate) {
      setError("Please select your ideal scheduled delivery date.");
      return;
    }

    setSubmitting(true);
    try {
      await axios.post("/api/rentals", {
        deliveryAddress: address,
        deliveryDate: new Date(deliveryDate)
      });
      
      // Clear local states
      clearCart();
      setSuccess(true);
      setTimeout(() => {
        navigate("/rentals");
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "There was an error while checking out your rental package.");
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="flex justify-center">
            <CheckCircle2 size={72} className="text-emerald-400 animate-bounce" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white mb-2">Order Confirmed!</h1>
            <p className="text-sm text-slate-350 leading-relaxed">
              Fantastic news! Your premium monthly lease subscription has been placed successfully in the queue. 
              Our delivery crew is mapping your address now.
            </p>
          </div>
          
          <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700/60 leading-relaxed text-left text-xs text-slate-400">
            <span className="block font-bold text-slate-200 mb-1">Slated Delivery Schedule:</span>
            <span>📍 {address}</span>
            <span className="block mt-1 font-mono">📅 {new Date(deliveryDate).toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>

          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="h-4 w-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Redirecting to your rentals dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full">
        {/* Back navigation */}
        <Link to="/cart" className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 mb-6 transition">
          <ChevronLeft size={16} />
          <span>Back to shopping cart</span>
        </Link>

        {cartItems.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-sm">
            <HelpCircle size={48} className="text-slate-300 mb-3" />
            <h2 className="text-lg font-bold text-slate-800">No items to checkout</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You must configure at least one active product subscription in your cart before routing to checkout.
            </p>
            <Link to="/" className="mt-4 inline-block text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2 rounded-xl transition shadow-md">
              Browse Catalogs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Form parameters */}
            <form onSubmit={handleCheckout} className="lg:col-span-7 bg-white border border-slate-100/70 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-50 pb-3">Configure Delivery & Handling</h2>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Shipping address */}
              <div className="space-y-1.5">
                <label htmlFor="delivery-address" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Leasing Delivery Address *
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <span className="absolute top-3 left-3 text-slate-400">
                    <MapPin size={16} />
                  </span>
                  <textarea
                    id="delivery-address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                    placeholder="Enter full physical residential address, street name, apartment/suite number, and zip code."
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">
                  * Verify coordinates. Shipping logistics and physical setup will occur strictly at this location.
                </span>
              </div>

              {/* Delivery Date Calendar */}
              <div className="space-y-1.5">
                <label htmlFor="delivery-date-input" className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Scheduled Delivery Date *
                </label>
                <div className="relative rounded-lg shadow-sm max-w-sm">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Calendar size={16} />
                  </span>
                  <input
                    id="delivery-date-input"
                    type="date"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="block w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>
                <span className="text-[10px] text-slate-400 block">
                  * Deliveries occur between 8:00 AM - 6:00 PM. Our agents will notify you 30 mins before arrival.
                </span>
              </div>

              {/* Submit Checkout */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  id="btn-place-order-submit"
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md transition disabled:opacity-50"
                >
                  <span>{submitting ? "Processing Order..." : `Place Subscription Order • $${totalMonthlyRent + totalSecurityDeposit}`}</span>
                </button>
              </div>

            </form>

            {/* Right Column: Checkout Items recap list */}
            <div className="lg:col-span-5 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm space-y-6">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-3">Review Subscription Package</h3>
              
              <div className="divide-y divide-slate-50 max-h-64 overflow-y-auto space-y-3 pr-1">
                {cartItems.map((item) => {
                  const prodId = item.product.id || item.product._id || "";
                  return (
                    <div key={prodId} className="flex items-center justify-between gap-3 pt-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-slate-50 rounded-lg overflow-hidden flex-shrink-0 border border-slate-100">
                          <img src={item.product.image} alt="" className="object-cover h-full w-full" />
                        </div>
                        <div className="text-xs">
                          <span className="font-bold text-slate-800 line-clamp-1">{item.product.name}</span>
                          <span className="text-[10px] text-slate-400 tracking-wide block capitalize">{item.tenure} mo • Qty: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-700 shrink-0">
                        ${item.product.monthlyRent * item.quantity}/mo
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Reoccurring Monthly Rent:</span>
                  <span className="font-bold text-slate-800">${totalMonthlyRent}/mo</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Fully Refundable Deposit:</span>
                  <span className="font-bold text-slate-800">${totalSecurityDeposit}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold text-sm border-t border-slate-100/60 pt-3">
                  <span>Initial Due (First Month):</span>
                  <span className="text-emerald-700 font-black">${totalMonthlyRent + totalSecurityDeposit}</span>
                </div>
              </div>

            </div>

          </div>
        )}
      </main>
    </div>
  );
};

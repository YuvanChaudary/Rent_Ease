import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ShoppingCart, LogIn, ChevronLeft, ShieldAlert, Timer, Package, Sparkles } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { useAuth } from "../context/AuthContext.tsx";
import { useCart } from "../context/CartContext.tsx";

interface Product {
  id: string;
  _id?: string;
  name: string;
  description: string;
  category: "Furniture" | "Appliances";
  monthlyRent: number;
  securityDeposit: number;
  tenureOptions: number[];
  image: string;
  quantity: number;
  available: boolean;
}

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTenure, setSelectedTenure] = useState<number>(3);
  const [quantity, setQuantity] = useState<number>(1);
  const [adding, setAdding] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await axios.get(`/api/products/${id}`);
        setProduct(res.data);
        if (res.data.tenureOptions && res.data.tenureOptions.length > 0) {
          setSelectedTenure(res.data.tenureOptions[0]);
        }
      } catch (err) {
        console.error("Fetch product logs issue:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      setNotification({
        type: "error",
        text: "You must be signed in to configure a subscription. Redirecting to registration..."
      });
      setTimeout(() => navigate("/login"), 2500);
      return;
    }

    if (!product) return;

    setAdding(true);
    setNotification(null);
    try {
      const prodId = product.id || product._id || "";
      await addItem(prodId, selectedTenure, quantity);
      setNotification({
        type: "success",
        text: `Successfully added ${quantity}x '${product.name}' to shopping cart!`
      });
      // Clear after 3 seconds
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      setNotification({
        type: "error",
        text: err.response?.data?.message || "Could not append item to shopping cart"
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-3">
          <div className="h-10 w-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-500">Loading subscription details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-center px-4">
          <ShieldAlert size={48} className="text-slate-300 mb-3" />
          <h2 className="text-2xl font-bold text-slate-900">Product not found</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            This item might have been deprecated or removed from the active leasing catalogs.
          </p>
          <Link to="/" className="mt-4 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-lg transition">
            Back to store
          </Link>
        </div>
      </div>
    );
  }

  const prodId = product.id || product._id || "";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full">
        {/* Back navigation link */}
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 mb-6 transition">
          <ChevronLeft size={16} />
          <span>Back to catalogs</span>
        </Link>

        {/* Detailed Container */}
        <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8">
          
          {/* Left Column: Product Image */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="h-96 w-full rounded-2xl overflow-hidden bg-slate-100">
              <img
                src={product.image}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Platform Assurances List */}
            <div className="grid grid-cols-3 gap-3 mt-6">
              <div className="bg-slate-50 rounded-xl p-3 text-center flex flex-col items-center">
                <Sparkles size={18} className="text-emerald-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-800">Mint Condition</span>
                <span className="text-[9px] text-slate-400 mt-0.5">Ultra-sanitized</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center flex flex-col items-center">
                <Timer size={18} className="text-emerald-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-800">Flexible Tenure</span>
                <span className="text-[9px] text-slate-400 mt-0.5">3 to 24 months</span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-center flex flex-col items-center">
                <Package size={18} className="text-emerald-600 mb-1" />
                <span className="text-[10px] font-bold text-slate-800">Free Relocation</span>
                <span className="text-[9px] text-slate-400 mt-0.5">Free delivery</span>
              </div>
            </div>
          </div>

          {/* Right Column: Configuration form */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Heading */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.8 rounded-md inline-block mb-2">
                  {product.category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {product.name}
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">ID: {prodId} • Stock: {product.quantity} items left</p>
              </div>

              {/* Cost Box */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-100/70">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Monthly Lease Rent</span>
                  <span className="text-2xl font-black text-emerald-700 mt-1">
                    ${product.monthlyRent}<span className="text-xs text-slate-400 font-normal">/mo</span>
                  </span>
                </div>
                <div className="flex flex-col border-l border-slate-200 pl-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Fully Refundable Deposit</span>
                  <span className="text-2xl font-black text-slate-700 mt-1">
                    ${product.securityDeposit}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase text-slate-800">Product overview</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Interactive Configuration */}
              <div className="space-y-4 pt-2">
                {/* 1. Tenure Options */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-800 block">Select Subscription Period:</span>
                  <div className="grid grid-cols-4 gap-2">
                    {product.tenureOptions.map((opt) => (
                      <button
                        key={opt}
                        id={`tenure-opt-${opt}`}
                        onClick={() => setSelectedTenure(opt)}
                        className={`py-2 px-1.5 rounded-xl border text-center transition ${
                          selectedTenure === opt
                            ? "bg-slate-900 border-slate-900 text-white font-bold"
                            : "bg-white border-slate-200 text-slate-600 hover:border-slate-400 font-semibold"
                        }`}
                      >
                        <span className="text-xs block">{opt}</span>
                        <span className="text-[8px] uppercase tracking-wider block opacity-70">Months</span>
                      </button>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400 leading-relaxed block">
                    * Longer tenures benefit from guaranteed price locks and free end-of-term upgrades.
                  </span>
                </div>

                {/* 2. Quantity Counter */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-bold text-slate-800">Select Quantity:</span>
                  <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
                    <button
                      id="qty-decrement"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 text-slate-500 hover:bg-slate-100 transition font-bold"
                      aria-label="Decrement"
                    >
                      -
                    </button>
                    <span className="px-4 text-xs font-bold text-slate-800">{quantity}</span>
                    <button
                      id="qty-increment"
                      onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                      className="p-2 text-slate-500 hover:bg-slate-100 transition font-bold"
                      aria-label="Increment"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Notification and Button */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              {notification && (
                <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  notification.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}>
                  <span className="font-semibold">{notification.text}</span>
                </div>
              )}

              {user?.role === "admin" ? (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-center text-xs font-semibold">
                  Administrator profiles cannot place orders or accumulate personal carts.
                </div>
              ) : (
                <button
                  id="btn-add-cart-submit"
                  onClick={handleAddToCart}
                  disabled={adding || !product.available}
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-650 text-white font-extrabold text-sm shadow-md transition disabled:opacity-50"
                >
                  <ShoppingCart size={18} />
                  <span>{adding ? "Configuring Cart..." : "Add subscription to Cart"}</span>
                </button>
              )}
            </div>

          </div>

        </div>
      </main>
    </div>
  );
};

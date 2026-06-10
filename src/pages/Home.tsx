import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, ArrowRight, Sofa, Tv } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";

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
  available: boolean;
}

export const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = "/api/products";
      const params: any = {};
      if (selectedCategory !== "All") {
        params.category = selectedCategory;
      }
      const res = await axios.get(url, { params });
      setProducts(res.data);
    } catch (err) {
      console.error("Retrieve products list error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      {/* Hero Showcase banner */}
      <header className="bg-slate-950 text-white overflow-hidden py-12 px-6 sm:px-12 relative">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1200')" }}></div>
        <div className="max-w-7xl mx-auto flex flex-col items-start relative z-10 space-y-4">
          <span className="text-emerald-400 font-bold tracking-widest text-xs uppercase bg-emerald-900/30 px-3 py-1 rounded-full">
            Smart Living, Simplified
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-100 tracking-tight max-w-2xl leading-tight">
            Furnish Your Ideal Home On A Flexible Subscription
          </h1>
          <p className="text-slate-300 max-w-lg text-sm sm:text-base leading-relaxed">
            Rent high-end designer furniture and ultra-efficient smart appliance sets on convenient monthly terms. Fast delivery, free setup, zero long-term commitments.
          </p>
          <div className="flex gap-4 pt-2">
            <button
              onClick={() => setSelectedCategory("Furniture")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition"
            >
              <Sofa size={16} />Browse Furniture
            </button>
            <button
              onClick={() => setSelectedCategory("Appliances")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-semibold text-sm transition"
            >
              <Tv size={16} />Explore Appliances
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full flex flex-col">
        
        {/* Search, filters, headings */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Our Premium Subscriptions</h2>
            <p className="text-xs text-slate-500">Pick from our curated durable collection</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input bar */}
            <div className="relative flex-1 sm:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search size={16} />
              </span>
              <input
                id="search-input"
                type="text"
                placeholder="Search sofas, refrigerators..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
              />
            </div>

            {/* Category selectors */}
            <div className="flex gap-1.5 p-1 bg-slate-200/60 rounded-lg">
              {["All", "Furniture", "Appliances"].map((cat) => (
                <button
                  key={cat}
                  id={`cat-btn-${cat.toLowerCase()}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Catalog Grid list */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-3">
            <div className="h-10 w-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm text-slate-500 font-semibold">Gathering RentEase collections...</span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20 bg-white border border-slate-100 rounded-2xl p-8">
            <SlidersHorizontal size={48} className="text-slate-300 mb-3" />
            <span className="text-lg font-bold text-slate-800">No matching products found</span>
            <span className="text-sm text-slate-500 max-w-md mt-1">
              We couldn't locate items corresponding to your search inputs. Refine keywords or toggle categories filter above.
            </span>
            <button
              onClick={() => { setSearch(""); setSelectedCategory("All"); }}
              className="mt-4 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-lg transition"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((p) => {
              const prodId = p.id || p._id || "";
              return (
                <div
                  key={prodId}
                  id={`product-card-${prodId}`}
                  className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col hover:shadow-lg hover:border-slate-200 transition duration-300"
                >
                  {/* Image banner */}
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transform hover:scale-102 transition duration-500"
                    />
                    <span className={`absolute top-3 right-3 px-2 py-0.8 text-[10px] font-bold rounded-md shadow-sm ${
                      p.available
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-rose-100 text-rose-800 border border-rose-200"
                    }`}>
                      {p.available ? "Active Stock" : "Out of Stock"}
                    </span>
                    <span className="absolute bottom-3 left-3 px-2 py-1 bg-slate-900/80 backdrop-blur-md rounded-md text-[10px] font-semibold text-white">
                      {p.category}
                    </span>
                  </div>

                  {/* Body textual */}
                  <div className="p-5 flex-1 flex flex-col space-y-3">
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-400 font-medium">Monthly Rent</span>
                        <span className="text-lg font-extrabold text-emerald-700">
                          ${p.monthlyRent}<span className="text-xs text-slate-400 font-normal">/mo</span>
                        </span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-xs text-slate-400 font-medium">Refundable Deposit</span>
                        <span className="text-sm font-semibold text-slate-700">
                          ${p.securityDeposit}
                        </span>
                      </div>
                    </div>

                    {/* Rent action link */}
                    <div className="pt-3">
                      <Link
                        id={`btn-view-${prodId}`}
                        to={`/products/${prodId}`}
                        className={`flex items-center justify-center gap-1.5 w-full py-2 px-4 rounded-xl font-bold text-xs shadow-sm transition ${
                          p.available
                            ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                            : "bg-slate-100 text-slate-400 pointer-events-none"
                        }`}
                      >
                        <span>{p.available ? "Configure Subscription" : "Sold out"}</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-xs mt-12 border-t border-slate-800">
        <p>© {new Date().getFullYear()} RentEase – Furniture & Appliance Rental Platform. Fast, convenient, clean.</p>
      </footer>
    </div>
  );
};

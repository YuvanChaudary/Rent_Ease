import React, { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Trash2, Edit2, X, RefreshCw, Layers, ShieldCheck } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { Sidebar } from "../components/Sidebar.tsx";

interface Product {
  id: string;
  _id?: string;
  name: string;
  description: string;
  category: "Furniture" | "Appliances";
  monthlyRent: number;
  securityDeposit: number;
  tenureOptions: number[];
  quantity: number;
  image: string;
  available: boolean;
}

export const AdminInventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Form management parameters
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Furniture" as "Furniture" | "Appliances",
    monthlyRent: "",
    securityDeposit: "",
    tenureOptionsString: "3, 6, 12, 24", // user inputs comma sep
    quantity: "10",
    image: ""
  });

  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/products");
      setProducts(res.data);
    } catch (err) {
      console.error("Retrieve products error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product option from the inventory database?")) {
      return;
    }
    setNotification(null);
    try {
      await axios.delete(`/api/products/${id}`);
      setNotification({ type: "success", text: "Product deleted from inventory successfully!" });
      await fetchProducts();
    } catch (err: any) {
      setNotification({ type: "error", text: err.response?.data?.message || "Could not delete this catalog option" });
    }
  };

  const handleEditClick = (p: Product) => {
    const prodId = p.id || p._id || "";
    setEditingId(prodId);
    setFormData({
      name: p.name,
      description: p.description,
      category: p.category,
      monthlyRent: String(p.monthlyRent),
      securityDeposit: String(p.securityDeposit),
      tenureOptionsString: p.tenureOptions.join(", "),
      quantity: String(p.quantity),
      image: p.image
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotification(null);

    // Validate
    if (!formData.name || !formData.description || !formData.monthlyRent || !formData.securityDeposit) {
      setNotification({ type: "error", text: "Please supply all required product details" });
      return;
    }

    const tOptions = formData.tenureOptionsString
      .split(",")
      .map(part => parseInt(part.trim(), 10))
      .filter(num => !isNaN(num));

    const payload = {
      name: formData.name,
      description: formData.description,
      category: formData.category,
      monthlyRent: Number(formData.monthlyRent),
      securityDeposit: Number(formData.securityDeposit),
      tenureOptions: tOptions.length ? tOptions : [3, 6, 12],
      quantity: Number(formData.quantity) || 1,
      image: formData.image || "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800",
    };

    try {
      if (editingId) {
        await axios.put(`/api/products/${editingId}`, payload);
        setNotification({ type: "success", text: "Product catalog entry updated successfully!" });
      } else {
        await axios.post("/api/products", payload);
        setNotification({ type: "success", text: "Product added to leasing catalogs successfully!" });
      }

      // Reset
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: "",
        description: "",
        category: "Furniture",
        monthlyRent: "",
        securityDeposit: "",
        tenureOptionsString: "3, 6, 12, 24",
        quantity: "10",
        image: ""
      });

      await fetchProducts();
    } catch (err: any) {
      setNotification({ type: "error", text: err.response?.data?.message || "There was an error updating product inventory logs." });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Layers className="text-emerald-600" size={24} />
                <span>Inventory stock management</span>
              </h1>
              <p className="text-xs text-slate-500">Edit products catalog, tracking stock availability parameters</p>
            </div>

            <div className="flex gap-2">
              <button
                id="btn-add-product"
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    name: "",
                    description: "",
                    category: "Furniture",
                    monthlyRent: "",
                    securityDeposit: "",
                    tenureOptionsString: "3, 6, 12, 24",
                    quantity: "10",
                    image: ""
                  });
                  setShowForm(!showForm);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm inline-flex items-center gap-1 transition"
              >
                <Plus size={14} />
                <span>Add Product</span>
              </button>
              
              <button
                id="btn-inventory-refresh"
                onClick={fetchProducts}
                className="p-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-xl shadow-sm transition"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {notification && (
            <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 ${
              notification.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-250" : "bg-rose-50 text-rose-800 border border-rose-250"
            }`}>
              <span>{notification.text}</span>
              <button onClick={() => setNotification(null)} className="opacity-60 hover:opacity-100"><X size={14} /></button>
            </div>
          )}

          {/* Form Overlay Drawer */}
          {showForm && (
            <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-md space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-black text-slate-900">
                  {editingId ? "Update Product Catalog" : "Add New Leasing Product Option"}
                </h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>

              <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Name */}
                <div className="flex flex-col gap-1 text-xs font-sans">
                  <label htmlFor="inv-name" className="font-bold text-slate-700 uppercase tracking-wide">Product Title *</label>
                  <input
                    id="inv-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="Emperor L-Shaped Sofa"
                  />
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1 text-xs font-sans">
                  <label htmlFor="inv-category" className="font-bold text-slate-700 uppercase tracking-wide">Subscription Category *</label>
                  <select
                    id="inv-category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none font-semibold"
                  >
                    <option value="Furniture">Furniture</option>
                    <option value="Appliances">Appliances</option>
                  </select>
                </div>

                {/* description */}
                <div className="flex flex-col gap-1 text-xs font-sans md:col-span-2">
                  <label htmlFor="inv-description" className="font-bold text-slate-700 uppercase tracking-wide">Subscription Description *</label>
                  <textarea
                    id="inv-description"
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="Provide overview details: materials, durability parameters, dimensions, electricity usage..."
                  />
                </div>

                {/* Monthly Rent */}
                <div className="flex flex-col gap-1 text-xs font-sans">
                  <label htmlFor="inv-rent" className="font-bold text-slate-700 uppercase tracking-wide">Monthly Lease Rent ($ USD) *</label>
                  <input
                    id="inv-rent"
                    type="number"
                    required
                    value={formData.monthlyRent}
                    onChange={(e) => setFormData({ ...formData, monthlyRent: e.target.value })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="39"
                  />
                </div>

                {/* Security Deposit */}
                <div className="flex flex-col gap-1 text-xs font-sans">
                  <label htmlFor="inv-deposit" className="font-bold text-slate-700 uppercase tracking-wide">Escrow Security Deposit ($ USD) *</label>
                  <input
                    id="inv-deposit"
                    type="number"
                    required
                    value={formData.securityDeposit}
                    onChange={(e) => setFormData({ ...formData, securityDeposit: e.target.value })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="120"
                  />
                </div>

                {/* Quantity */}
                <div className="flex flex-col gap-1 text-xs font-sans">
                  <label htmlFor="inv-quantity" className="font-bold text-slate-700 uppercase tracking-wide">In-Stock Quantity *</label>
                  <input
                    id="inv-quantity"
                    type="number"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="15"
                  />
                </div>

                {/* Tenure Options */}
                <div className="flex flex-col gap-1 text-xs font-sans">
                  <label htmlFor="inv-tenures" className="font-bold text-slate-700 uppercase tracking-wide font-mono">Tenure Periods (Months, Comma-separated)</label>
                  <input
                    id="inv-tenures"
                    type="text"
                    value={formData.tenureOptionsString}
                    onChange={(e) => setFormData({ ...formData, tenureOptionsString: e.target.value })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="3, 6, 12, 24"
                  />
                </div>

                {/* Image URL */}
                <div className="flex flex-col gap-1 text-xs font-sans md:col-span-2">
                  <label htmlFor="inv-image" className="font-bold text-slate-700 uppercase tracking-wide">Product Image URL</label>
                  <input
                    id="inv-image"
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div className="md:col-span-2 pt-2 flex justify-end gap-2 text-xs">
                  <button
                    id="btn-inv-submit"
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold tracking-wide transition shadow-sm"
                  >
                    {editingId ? "Save Changes" : "Create Product"}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Catalog items list */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-2">
              <div className="h-8 w-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-slate-400 font-semibold font-mono">Retriving warehouse inventory...</span>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden divide-y divide-slate-100">
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-6 py-4">Option Product</th>
                      <th className="px-6 py-4">Monthly rent</th>
                      <th className="px-6 py-4">Security deposit</th>
                      <th className="px-6 py-4">Stock level</th>
                      <th className="px-6 py-4">Lease tenures</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                    {products.map((p) => {
                      const prodId = p.id || p._id || "";
                      return (
                        <tr key={prodId} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-4 flex items-center gap-3">
                            <div className="h-10 w-10 bg-slate-50 border rounded-lg overflow-hidden shrink-0">
                              <img src={p.image} alt="" className="object-cover h-full w-full" />
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 block leading-tight">{p.name}</span>
                              <span className="text-[10px] text-slate-400 font-semibold block capitalize">{p.category}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-bold text-emerald-700">
                            ${p.monthlyRent}/mo
                          </td>
                          <td className="px-6 py-4">
                            ${p.securityDeposit}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              p.quantity > 5 
                                ? "bg-slate-100 text-slate-800" 
                                : p.quantity > 0 
                                  ? "bg-amber-50 text-amber-800" 
                                  : "bg-rose-50 text-rose-800"
                            }`}>
                              {p.quantity} units
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono text-[9px] text-slate-400">
                            {p.tenureOptions.join(", ")} mos
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                id={`btn-edit-${prodId}`}
                                onClick={() => handleEditClick(p)}
                                className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition"
                                title="Edit Product"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                id={`btn-delete-${prodId}`}
                                onClick={() => handleDelete(prodId)}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Delete Product"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </div>
          )}

        </main>
      </div>
    </div>
  );
};

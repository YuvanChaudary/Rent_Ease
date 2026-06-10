import React, { useState, useEffect } from "react";
import axios from "axios";
import { RefreshCw, ReceiptText, ShieldCheck, Check, X, Ban } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { Sidebar } from "../components/Sidebar.tsx";

interface Rental {
  id: string;
  _id?: string;
  userId: string;
  productId: string;
  user?: any;
  product?: any;
  deliveryAddress: string;
  deliveryDate: string;
  rentalStartDate: string;
  rentalEndDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: "pending" | "approved" | "rejected" | "active" | "completed" | "cancelled";
  createdAt: string;
}

export const AdminRentals: React.FC = () => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/rentals");
      setRentals(res.data);
    } catch (err) {
      console.error("Fetch all rentals logs failure:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    setMsg(null);
    try {
      await axios.put(`/api/rentals/${id}`, { status: newStatus });
      setMsg({ type: "success", text: `Rental status updated successfully to ${newStatus}!` });
      await fetchRentals();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not modify status state" });
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-100 text-amber-800 border-amber-200";
      case "approved": return "bg-blue-100 text-blue-800 border-blue-200";
      case "active": return "bg-emerald-100 text-emerald-800 border-emerald-250";
      case "completed": return "bg-slate-100 text-slate-800 border-slate-300";
      default: return "bg-rose-100 text-rose-800 border-rose-200";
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
                <ReceiptText className="text-emerald-700" size={24} />
                <span>Tenant Rental active orders</span>
              </h1>
              <p className="text-xs text-slate-500">Approve new orders, verify lease timelines, and close subscriptions</p>
            </div>
            
            <button
              id="btn-refresh-admin-rentals"
              onClick={fetchRentals}
              className="p-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-xl shadow-sm transition"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          {msg && (
            <div className={`p-4 rounded-xl text-xs font-semibold ${
              msg.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-250" : "bg-rose-50 text-rose-800 border border-rose-250"
            }`}>
              <span>{msg.text}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-2">
              <div className="h-8 w-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-slate-400 font-semibold font-mono">Retriving active tenant schedules...</span>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                    <tr>
                      <th className="px-6 py-4">Reference ID</th>
                      <th className="px-6 py-4">Customer info</th>
                      <th className="px-6 py-4">Option Product</th>
                      <th className="px-6 py-4">Address shipping</th>
                      <th className="px-6 py-4">Contract Dates</th>
                      <th className="px-6 py-4">Finance due</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-center">Manage order</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                    {rentals.map((r) => {
                      const rentalId = r.id || r._id || "";
                      const cUser = r.user || {};
                      const cProduct = r.product || {};
                      const startF = new Date(r.rentalStartDate).toLocaleDateString();
                      const endF = new Date(r.rentalEndDate).toLocaleDateString();

                      return (
                        <tr key={rentalId} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-4 font-mono text-[10px] text-slate-400">
                            {rentalId.substring(0, 10)}...
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-900 block leading-tight">{cUser.name || "Customer"}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{cUser.email || "Details missing"}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-800 block line-clamp-1">{cProduct.name || "Default Product"}</span>
                            <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mt-0.5">{cProduct.category}</span>
                          </td>
                          <td className="px-6 py-4 leading-normal font-sans max-w-[130px] truncate" title={r.deliveryAddress}>
                            {r.deliveryAddress}
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-650">
                            <span>{startF} - {endF}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-emerald-700 font-bold block">${r.monthlyRent} Rent</span>
                            <span className="text-[9px] text-slate-400 block">${r.securityDeposit} Deposit</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md border uppercase shrink-0 ${getStatusStyle(r.status)}`}>
                              {r.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* If pending: displays Approve, Reject */}
                              {r.status === "pending" && (
                                <>
                                  <button
                                    id={`btn-approve-${rentalId}`}
                                    onClick={() => updateStatus(rentalId, "approved")}
                                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded border border-emerald-250 shadow-sm"
                                    title="Approve Order"
                                  >
                                    <Check size={14} />
                                  </button>
                                  <button
                                    id={`btn-reject-${rentalId}`}
                                    onClick={() => updateStatus(rentalId, "rejected")}
                                    className="p-1 text-rose-600 hover:bg-rose-50 rounded border border-rose-250 shadow-sm"
                                    title="Reject Order"
                                  >
                                    <X size={14} />
                                  </button>
                                </>
                              )}

                              {/* If approved: dispatch delivery (Transition to active) */}
                              {r.status === "approved" && (
                                <button
                                  id={`btn-dispatch-${rentalId}`}
                                  onClick={() => updateStatus(rentalId, "active")}
                                  className="px-2.5 py-1 text-[10px] font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition"
                                  title="Dispatch delivery and start lease subscription"
                                >
                                  Mark Active
                                </button>
                              )}

                              {/* If active: close lease (complete) */}
                              {r.status === "active" && (
                                <button
                                  id={`btn-complete-${rentalId}`}
                                  onClick={() => updateStatus(rentalId, "completed")}
                                  className="px-2.5 py-1 text-[10px] font-extrabold text-slate-800 bg-slate-200 hover:bg-slate-350 rounded-lg border border-slate-300 shadow-sm transition"
                                  title="Rent term concluded, security refunded"
                                >
                                  Complete Lease
                                </button>
                              )}

                              {/* Terminal conditions block */}
                              {["completed", "cancelled", "rejected"].includes(r.status) && (
                                <span className="text-[10px] text-slate-400 font-mono italic">Concluded</span>
                              )}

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

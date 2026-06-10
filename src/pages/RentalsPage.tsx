import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Timer, AlertCircle, RefreshCw, XCircle, Wrench, ShieldCheck, CheckCircle, HelpCircle } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";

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

export const RentalsPage: React.FC = () => {
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modal/Inline variables for Extension and Maintenance
  const [activeRentalId, setActiveRentalId] = useState<string | null>(null);
  const [extendTerm, setExtendTerm] = useState<number>(3);
  const [issueDesc, setIssueDesc] = useState<string>("");
  const [activeMaintProdId, setActiveMaintProdId] = useState<string | null>(null);

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/api/rentals/user");
      setRentals(res.data);
    } catch (err: any) {
      setError("Failed to load your rentals list");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRental = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this subscription package?")) {
      return;
    }
    setMsg(null);
    try {
      await axios.put(`/api/rentals/${id}`, { status: "cancelled" });
      setMsg({ type: "success", text: "Rental package lease canceled successfully." });
      await fetchRentals();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not cancel rental plan." });
    }
  };

  const handleExtendRental = async (id: string) => {
    setMsg(null);
    try {
      await axios.put(`/api/rentals/${id}`, { extendMonths: extendTerm });
      setMsg({ type: "success", text: `Lease has been extended successfully by ${extendTerm} months!` });
      setActiveRentalId(null);
      await fetchRentals();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not extend your rental plan." });
    }
  };

  const handleCreateMaintenance = async (productId: string) => {
    if (!issueDesc) {
      alert("Provide a description of the defect before raising a ticket");
      return;
    }
    setMsg(null);
    try {
      await axios.post("/api/maintenance", { productId, issueDescription: issueDesc });
      setMsg({ type: "success", text: "Maintenance support ticket raised successfully! Track in Maintenance portal." });
      setActiveMaintProdId(null);
      setIssueDesc("");
      window.scrollTo(0, 0);
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not raise support ticket." });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-amber-50 text-amber-800 border-amber-200";
      case "approved": return "bg-blue-50 text-blue-800 border-blue-200";
      case "active": return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "completed": return "bg-slate-100 text-slate-800 border-slate-350";
      case "cancelled": return "bg-rose-50 text-rose-800 border-rose-250";
      case "rejected": return "bg-rose-50 text-rose-800 border-rose-250";
      default: return "bg-slate-50 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Active Subscriptions</h1>
            <p className="text-xs text-slate-500">Track and manage lease periods of rented assets</p>
          </div>
          <button
            id="btn-refresh-rentals"
            onClick={fetchRentals}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 rounded-lg transition"
            title="Referesh list"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {msg && (
          <div className={`p-4 rounded-xl text-xs font-semibold mb-6 flex items-start gap-2 ${
            msg.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}>
            <span>{msg.text}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-2">
            <div className="h-8 w-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs text-slate-400 font-semibold">Gathering rentals history...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <AlertCircle size={40} className="text-rose-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">{error}</p>
          </div>
        ) : rentals.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-sm flex flex-col items-center">
            <HelpCircle size={48} className="text-slate-300 mb-3" />
            <h2 className="text-lg font-bold text-slate-800">No rentals found</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto p-1 leading-relaxed">
              You do not have any active or historical lease plans yet. browse our online catalog to schedule delivery!
            </p>
            <Link to="/" className="mt-6 inline-flex text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-xl transition shadow-md">
              Browse products catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {rentals.map((r) => {
              const rentalId = r.id || r._id || "";
              const activeProduct = r.product || {};
              const pId = activeProduct.id || activeProduct._id || "";
              const startFmt = new Date(r.rentalStartDate).toLocaleDateString();
              const endFmt = new Date(r.rentalEndDate).toLocaleDateString();

              // Calculate remaining days if active
              let daysLeftMsg = "";
              if (r.status === "active") {
                const diffTime = new Date(r.rentalEndDate).getTime() - new Date().getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                daysLeftMsg = diffDays > 0 ? `${diffDays} days remaining` : "Awaiting return";
              }

              return (
                <div
                  key={rentalId}
                  id={`rental-card-${rentalId}`}
                  className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-6 shadow-sm divide-y divide-slate-50 space-y-5"
                >
                  
                  {/* Part 1: Top overview bar */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-1">
                    
                    <div className="flex gap-4 items-center">
                      <div className="h-16 w-16 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex-shrink-0">
                        <img src={activeProduct.image} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">{activeProduct.category}</span>
                        <h2 className="text-sm font-bold text-slate-900 line-clamp-1 leading-snug">{activeProduct.name}</h2>
                        <span className="text-[10px] text-slate-400 block mt-0.5">Rental Plan Code: {rentalId}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-2.5 py-0.8 text-[10px] font-bold uppercase rounded-md border ${getStatusColor(r.status)}`}>
                        {r.status === "approved" ? "Scheduled Delivery" : r.status}
                      </span>
                      {daysLeftMsg && (
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.8 rounded-md flex items-center gap-1">
                          <Timer size={13} />
                          {daysLeftMsg}
                        </span>
                      )}
                    </div>

                  </div>

                  {/* Part 2: Billing & Term parameters */}
                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-1">
                    
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Logistics Shipping Area</span>
                      <span className="text-xs font-semibold text-slate-700 block mt-1 line-clamp-1">{r.deliveryAddress}</span>
                    </div>

                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Lease Contract Period</span>
                      <span className="text-xs font-semibold text-slate-700 block mt-1">
                        {startFmt} - {endFmt}
                      </span>
                    </div>

                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Monthly Rental</span>
                      <span className="text-xs font-extrabold text-emerald-700 block mt-1">
                        ${r.monthlyRent}<span className="text-[10px] font-normal text-slate-400">/mo</span>
                      </span>
                    </div>

                    <div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Escrow Deposit</span>
                      <span className="text-xs font-semibold text-slate-700 block mt-1">
                        ${r.securityDeposit}
                      </span>
                    </div>

                  </div>

                  {/* Part 3: Interactions (Extend, Cancel, Maintenance Request) */}
                  <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-[10px] text-slate-400 font-mono">
                      Slated Delivery Target: {new Date(r.deliveryDate).toLocaleDateString()}
                    </span>

                    <div className="flex flex-wrap gap-2.5">
                      
                      {/* Cancel rental button (if pending) */}
                      {["pending", "approved"].includes(r.status) && (
                        <button
                          id={`btn-cancel-lease-${rentalId}`}
                          onClick={() => handleCancelRental(rentalId)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 hover:border-rose-400 text-rose-700 hover:bg-rose-50 text-[11px] font-bold transition"
                        >
                          <XCircle size={14} />
                          <span>Cancel Lease</span>
                        </button>
                      )}

                      {/* Raise repair ticket */}
                      {["approved", "active"].includes(r.status) && (
                        <button
                          id={`btn-report-maint-${rentalId}`}
                          onClick={() => {
                            setActiveMaintProdId(activeMaintProdId === pId ? null : pId);
                            setActiveRentalId(null);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-350 text-slate-700 hover:bg-slate-50 text-[11px] font-bold transition font-sans"
                        >
                          <Wrench size={14} />
                          <span>Request Maintenance</span>
                        </button>
                      )}

                      {/* Extend subscription */}
                      {r.status === "active" && (
                        <button
                          id={`btn-extend-lease-${rentalId}`}
                          onClick={() => {
                            setActiveRentalId(activeRentalId === rentalId ? null : rentalId);
                            setActiveMaintProdId(null);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition shadow-sm"
                        >
                          <Timer size={14} />
                          <span>Extend Tenure</span>
                        </button>
                      )}

                    </div>
                  </div>

                  {/* Dynamic Slide Drawer: Extend Form */}
                  {activeRentalId === rentalId && (
                    <div id={`drawer-extend-${rentalId}`} className="pt-4 bg-slate-50 p-4 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold text-slate-800">Extend your lease period</h4>
                      <p className="text-[10px] text-slate-500">Pick from our standard price-locked extension terms:</p>
                      
                      <div className="flex items-center gap-3">
                        <select
                          id={`select-extend-term-${rentalId}`}
                          value={extendTerm}
                          onChange={(e) => setExtendTerm(Number(e.target.value))}
                          className="text-xs font-semibold py-1.5 px-3 border border-slate-200 bg-white rounded-lg focus:outline-none"
                        >
                          <option value={1}>1 Month</option>
                          <option value={3}>3 Months</option>
                          <option value={6}>6 Months</option>
                          <option value={12}>12 Months</option>
                        </select>
                        
                        <button
                          id={`btn-confirm-extend-${rentalId}`}
                          onClick={() => handleExtendRental(rentalId)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition"
                        >
                          Confirm Extension
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Dynamic Slide Drawer: Maintenance request form */}
                  {activeMaintProdId === pId && (
                    <div id={`drawer-maint-${rentalId}`} className="pt-4 bg-amber-50/50 border border-amber-100 p-4 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        <Wrench size={13} className="text-amber-500" />
                        Identify defect issue to repair
                      </h4>
                      <p className="text-[10px] text-slate-500">Explain what isn't working as expected. Our technicians will reach out within 2 hours.</p>
                      
                      <div className="space-y-2">
                        <textarea
                          id={`maint-issue-desc-${pId}`}
                          required
                          value={issueDesc}
                          onChange={(e) => setIssueDesc(e.target.value)}
                          rows={2}
                          className="block w-full p-2.5 bg-white text-xs text-slate-700 rounded-lg border border-slate-200 focus:outline-none"
                          placeholder="Fridge is not cooling / sofa fabric stain tear / table leg minor wobble..."
                        />
                        <button
                          id={`btn-submit-maint-${pId}`}
                          onClick={() => handleCreateMaintenance(pId)}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition"
                        >
                          Raise Support Ticket
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

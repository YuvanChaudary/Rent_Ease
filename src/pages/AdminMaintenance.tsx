import React, { useState, useEffect } from "react";
import axios from "axios";
import { RefreshCw, Wrench, ShieldCheck, CheckSquare, Settings } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { Sidebar } from "../components/Sidebar.tsx";

interface MaintenanceTicket {
  id: string;
  _id?: string;
  userId: string;
  productId: string;
  user?: any;
  product?: any;
  issueDescription: string;
  status: "pending" | "resolving" | "resolved";
  createdAt: string;
}

export const AdminMaintenance: React.FC = () => {
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/maintenance");
      setTickets(res.data);
    } catch (err) {
      console.error("Fetch maintenance tickets logs error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    setMsg(null);
    try {
      await axios.put(`/api/maintenance/${id}`, { status: newStatus });
      setMsg({ type: "success", text: "Successfully updated support ticket repair stage!" });
      await fetchTickets();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not alter repair status." });
    }
  };

  const getStatusRowClass = (status: string) => {
    switch (status) {
      case "pending": return "text-amber-800 bg-amber-50 border-amber-200";
      case "resolving": return "text-blue-800 bg-blue-50 border-blue-200";
      case "resolved": return "text-emerald-800 bg-emerald-50 border-emerald-250";
      default: return "";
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
                <Wrench className="text-emerald-700" size={24} />
                <span>Maintenance repair requests</span>
              </h1>
              <p className="text-xs text-slate-500">Track user maintenance requests, schedule technicians, and mark completed repairs</p>
            </div>
            
            <button
              id="refresh-admin-tickets-btn"
              onClick={fetchTickets}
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
              <span className="text-xs text-slate-400 font-semibold font-mono">Retriving support logs...</span>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                    <tr>
                      <th className="px-6 py-4">Ticket ID</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Asset item</th>
                      <th className="px-6 py-4">Defect description</th>
                      <th className="px-6 py-4">Date raised</th>
                      <th className="px-6 py-4">Repair phase</th>
                      <th className="px-6 py-4 text-center">Change state</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                    {tickets.map((t) => {
                      const ticketId = t.id || t._id || "";
                      const cUser = t.user || {};
                      const cProduct = t.product || {};
                      const raisedF = new Date(t.createdAt).toLocaleDateString();

                      return (
                        <tr key={ticketId} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-4 font-mono text-[10px] text-slate-400">
                            {ticketId.substring(0, 10)}...
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-900 block leading-tight">{cUser.name || "Customer"}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Phone: {cUser.phone || "N/A"}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-800 block line-clamp-1">{cProduct.name || "Default Product"}</span>
                            <span className="text-[9px] text-slate-400 block uppercase tracking-wider font-bold mt-0.5">{cProduct.category}</span>
                          </td>
                          <td className="px-6 py-4 leading-relaxed font-sans max-w-[200px]" title={t.issueDescription}>
                            {t.issueDescription}
                          </td>
                          <td className="px-6 py-4 font-semibold text-slate-550">
                            {raisedF}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded border uppercase shrink-0 ${getStatusRowClass(t.status)}`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center">
                              <select
                                id={`status-select-${ticketId}`}
                                value={t.status}
                                onChange={(e) => handleStatusChange(ticketId, e.target.value)}
                                className="text-xs font-semibold py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              >
                                <option value="pending">Pending</option>
                                <option value="resolving">Resolving</option>
                                <option value="resolved">Resolved</option>
                              </select>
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

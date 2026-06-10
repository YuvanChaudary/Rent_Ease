import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { AlertCircle, RefreshCw, Clock, CheckCircle2, PlayCircle, HelpCircle } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";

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

export const MaintenancePage: React.FC = () => {
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/api/maintenance");
      setTickets(res.data);
    } catch (err: any) {
      setError("Failed to load your maintenance tickets");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock size={16} className="text-amber-500 animate-pulse" />;
      case "resolving": return <PlayCircle size={16} className="text-blue-500" />;
      case "resolved": return <CheckCircle2 size={16} className="text-emerald-500" />;
      default: return <Clock size={16} className="text-slate-400" />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "pending": return "text-amber-800 bg-amber-50 border-amber-200";
      case "resolving": return "text-blue-800 bg-blue-50 border-blue-200";
      case "resolved": return "text-emerald-800 bg-emerald-50 border-emerald-200";
      default: return "text-slate-800 bg-slate-50 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Maintenance & Setup Tickets</h1>
            <p className="text-xs text-slate-500">Track current repair states and support requests</p>
          </div>
          <button
            id="btn-refresh-maint"
            onClick={fetchTickets}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 rounded-lg transition"
            title="Refresh tickets list"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-2">
            <div className="h-8 w-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs text-slate-400 font-semibold">Gathering tickets state...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <AlertCircle size={40} className="text-rose-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">{error}</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-sm flex flex-col items-center">
            <HelpCircle size={48} className="text-slate-300 mb-3" />
            <h2 className="text-lg font-bold text-slate-800">No active requests</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
              We haven't recorded any reported defects or physical repair requests for your active subscriptions. Awesome!
            </p>
            <Link to="/rentals" className="mt-6 inline-flex text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-xl transition shadow-md">
              Raise a request of lease
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tickets.map((t) => {
              const ticketId = t.id || t._id || "";
              const itemProduct = t.product || {};
              const ticketDate = new Date(t.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric"
              });

              return (
                <div
                  key={ticketId}
                  id={`ticket-card-${ticketId}`}
                  className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4 hover:shadow-md transition"
                >
                  {/* Card Header Product */}
                  <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-slate-50 border border-slate-100 rounded-lg overflow-hidden shrink-0">
                        <img src={itemProduct.image} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-800 leading-tight">{itemProduct.name || "Identified Product"}</h3>
                        <span className="text-[10px] text-slate-400 tracking-wide block capitalize">{itemProduct.category} Item</span>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase border flex items-center gap-1 shrink-0 ${getStatusClass(t.status)}`}>
                      {getStatusIcon(t.status)}
                      <span>{t.status}</span>
                    </span>
                  </div>

                  {/* Body issue */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Issue reported</span>
                    <p className="text-xs text-slate-600 leading-relaxed font-sans">{t.issueDescription}</p>
                  </div>

                  {/* Footer status timelines */}
                  <div className="pt-2 border-t border-slate-100/60 flex justify-between items-center text-[10px] text-slate-400">
                    <span>Raised on {ticketDate}</span>
                    <span className="font-mono">Ticket Code: {ticketId}</span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

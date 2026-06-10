import React, { useState, useEffect } from "react";
import axios from "axios";
import { Users, LayoutDashboard, Receipt, RefreshCw, BarChart2, ShieldCheck, Activity } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { Sidebar } from "../components/Sidebar.tsx";

interface Stats {
  summary: {
    totalUsers: number;
    totalProducts: number;
    activeRentals: number;
    totalRevenue: number;
    pendingMaintenance: number;
  };
  charts: {
    revenueData: { name: string; amount: number }[];
    categoryStats: { name: string; count: number }[];
    utilizationStats: { name: string; value: number }[];
  };
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Fetch dashboard metrics failure:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        {/* Sidebar administrative navigation */}
        <Sidebar />

        {/* Content body */}
        <main className="flex-1 p-6 sm:p-8 space-y-8">
          
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <LayoutDashboard className="text-emerald-600" size={24} />
                <span>Admin KPI Dashboard</span>
              </h1>
              <p className="text-xs text-slate-500">Real-time subscription volumes and physical stock overview</p>
            </div>
            
            <button
              id="refresh-stats-btn"
              onClick={fetchStats}
              className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl shadow-sm inline-flex items-center gap-1.5 transition"
            >
              <RefreshCw size={13} />
              <span>Refresh Metrics</span>
            </button>
          </div>

          {loading || !stats ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-2">
              <div className="h-10 w-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm font-semibold text-slate-500">Calculating system financials...</span>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Part 1: KPI Grid Summary info */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                
                {/* Users Count */}
                <div id="kpi-users" className="bg-white border border-slate-200/40 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <Users size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Total Users</span>
                    <span className="text-2xl font-black text-slate-800 leading-tight">{stats.summary.totalUsers}</span>
                  </div>
                </div>

                {/* Active Subscriptions Count */}
                <div id="kpi-rentals" className="bg-white border border-slate-200/40 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Activity size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Active Rentals</span>
                    <span className="text-2xl font-black text-slate-800 leading-tight">{stats.summary.activeRentals}</span>
                  </div>
                </div>

                {/* Earnings Revenue */}
                <div id="kpi-revenue" className="bg-white border border-slate-200/40 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                    <Receipt size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Gross Revenue</span>
                    <span className="text-2xl font-black text-slate-800 leading-tight">${stats.summary.totalRevenue}</span>
                  </div>
                </div>

                {/* Pending Support Tasks */}
                <div id="kpi-maintenance" className="bg-white border border-slate-200/40 p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                    <BarChart2 size={20} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Support Tickets</span>
                    <span className="text-2xl font-black text-slate-800 leading-tight">{stats.summary.pendingMaintenance}</span>
                  </div>
                </div>

              </section>

              {/* Part 2: Charts blocks */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* 1. Bar Chart for Monthly earned Revenue */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-slate-900 leading-tight">Monthly Gross Revenue</h3>
                    <p className="text-[10px] text-slate-400">Aggregated from initial and active subscription terms</p>
                  </div>

                  {/* Pure HTML Bar visualization */}
                  <div className="h-64 flex items-end justify-between gap-4 pt-4 border-b border-slate-100 pb-1 px-4">
                    {stats.charts.revenueData.map((d) => {
                      // Calculate height percentages securely
                      const maxVal = Math.max(...stats.charts.revenueData.map(item => item.amount), 1);
                      const pct = Math.max(12, Math.floor((d.amount / maxVal) * 85));

                      return (
                        <div key={d.name} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer h-full justify-end">
                          <span className="text-[10px] font-bold text-emerald-700 opacity-0 group-hover:opacity-100 transition duration-300">
                            ${d.amount}
                          </span>
                          <div
                            className="w-full bg-slate-100 group-hover:bg-gradient-to-t group-hover:from-emerald-600 group-hover:to-teal-500 rounded-t-lg transition-all duration-500 shadow-sm"
                            style={{ height: `${pct}%` }}
                          />
                          <span className="text-[10px] font-semibold text-slate-500">{d.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Side Widgets: Category Stock & Stock Availability distribution */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                  
                  {/* Category counts overview widget */}
                  <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Asset categories distribution</h3>
                      <p className="text-[10px] text-slate-400 mt-1">Number of options in active catalog</p>
                    </div>

                    <div className="space-y-3 py-4">
                      {stats.charts.categoryStats.map((cat) => {
                        const maxCount = Math.max(...stats.charts.categoryStats.map(item => item.count), 1);
                        const widthPct = Math.ceil((cat.count / maxCount) * 100);

                        return (
                          <div key={cat.name} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-700">
                              <span>{cat.name}</span>
                              <span>{cat.count} items</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div className="bg-slate-900 h-full rounded-full transition-all duration-500" style={{ width: `${widthPct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stock Availability status widget */}
                  <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Product Utilization</h3>
                      <p className="text-[10px] text-slate-400 mt-1">Ratio of catalog currently in active lease cycles</p>
                    </div>

                    <div className="space-y-3 py-4">
                      {stats.charts.utilizationStats.map((item) => (
                        <div key={item.name} className="flex justify-between items-center bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs">
                          <span className="font-semibold text-slate-700">{item.name}</span>
                          <span className="font-bold text-slate-900">{item.value} units</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </section>

            </div>
          )}

        </main>
      </div>
    </div>
  );
};

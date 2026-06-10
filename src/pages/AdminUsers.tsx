import React, { useState, useEffect } from "react";
import axios from "axios";
import { RefreshCw, Users, ShieldAlert, Trash2, Shield, UserCheck, UserX } from "lucide-react";
import { Navbar } from "../components/Navbar.tsx";
import { Sidebar } from "../components/Sidebar.tsx";

interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: "user" | "admin";
  status: "active" | "blocked";
}

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/api/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Fetch registered users logs issue:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleBlockStatus = async (id: string, currentStatus: "active" | "blocked") => {
    setMsg(null);
    const newStatus = currentStatus === "active" ? "blocked" : "active";
    try {
      await axios.put(`/api/admin/users/${id}`, { status: newStatus });
      setMsg({ type: "success", text: `Successfully updated user status to ${newStatus}!` });
      await fetchUsers();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not change user parameters." });
    }
  };

  const deleteUser = async (id: string) => {
    if (!window.confirm("Are you sure you want to completely purge this user profile from the database? Warning: This action cannot be undone!")) {
      return;
    }
    setMsg(null);
    try {
      await axios.delete(`/api/admin/users/${id}`);
      setMsg({ type: "success", text: "Successfully purged user profile from standard records!" });
      await fetchUsers();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Could not delete user profile." });
    }
  };

  const getStatusColor = (status: string) => {
    return status === "active"
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : "bg-rose-50 text-rose-800 border-rose-200";
  };

  const getRoleColor = (role: string) => {
    return role === "admin"
      ? "bg-purple-100 text-purple-800 border-purple-250 animate-pulse"
      : "bg-slate-100 text-slate-800 border-slate-200";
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
                <Users className="text-emerald-700" size={24} />
                <span>Customer base directories</span>
              </h1>
              <p className="text-xs text-slate-500">View registered users, revoke system access privileges, or purge directory files</p>
            </div>
            
            <button
              id="refresh-admin-users-btn"
              onClick={fetchUsers}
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
              <span className="text-xs text-slate-400 font-semibold font-mono">Loading user registries...</span>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-sans border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                    <tr>
                      <th className="px-6 py-4">Tenant Identity</th>
                      <th className="px-6 py-4">Contact Phone</th>
                      <th className="px-6 py-4">Default Residence</th>
                      <th className="px-6 py-4">System role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-center">Manage Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                    {users.map((u) => {
                      const uId = u.id || u._id || "";
                      return (
                        <tr key={uId} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-900 block leading-tight">{u.name || "N/A"}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{u.email}</span>
                          </td>
                          <td className="px-6 py-4">
                            {u.phone || <span className="text-slate-400 italic">Not set</span>}
                          </td>
                          <td className="px-6 py-4 max-w-[180px] truncate" title={u.address}>
                            {u.address || <span className="text-slate-400 italic">Not set</span>}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md border uppercase ${getRoleColor(u.role)}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md border uppercase ${getStatusColor(u.status)}`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Toggle block/unblock */}
                              <button
                                id={`btn-block-toggle-${uId}`}
                                onClick={() => toggleBlockStatus(uId, u.status)}
                                className={`p-1.5 rounded-lg border transition ${
                                  u.status === "active"
                                    ? "text-rose-600 hover:bg-rose-50 border-rose-200"
                                    : "text-emerald-600 hover:bg-emerald-50 border-emerald-200"
                                }`}
                                title={u.status === "active" ? "Block access" : "Activate access"}
                              >
                                {u.status === "active" ? <UserX size={14} /> : <UserCheck size={14} />}
                              </button>

                              {/* Purge user account */}
                              <button
                                id={`btn-purge-user-${uId}`}
                                onClick={() => deleteUser(uId)}
                                className="p-1.5 text-slate-450 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-lg transition"
                                title="Purge user file"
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

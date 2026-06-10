import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Cuboid as Cube, ReceiptText, ShieldAlert, Users, Undo2 } from "lucide-react";

export const Sidebar: React.FC = () => {
  const location = useLocation();

  const menuItems = [
    {
      name: "Dashboard Stats",
      path: "/admin",
      icon: LayoutDashboard,
      color: "text-blue-500 bg-blue-50"
    },
    {
      name: "Inventory stock",
      path: "/admin/inventory",
      icon: Cube,
      color: "text-emerald-500 bg-emerald-50"
    },
    {
      name: "Tenant Rentals",
      path: "/admin/rentals",
      icon: ReceiptText,
      color: "text-amber-500 bg-amber-50"
    },
    {
      name: "Maintenance Tickets",
      path: "/admin/maintenance",
      icon: ShieldAlert,
      color: "text-rose-500 bg-rose-50"
    },
    {
      name: "User Databases",
      path: "/admin/users",
      icon: Users,
      color: "text-purple-500 bg-purple-50"
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex-shrink-0 min-h-screen hidden lg:flex flex-col border-r border-slate-800">
      
      {/* Brand header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">
            Admin HQ
          </span>
          <span className="text-xs text-slate-400">RentEase Platform Engine</span>
        </div>
      </div>

      {/* Side Links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              id={`sidebar-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition ${
                isActive
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/20"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
              }`}
            >
              <IconComponent size={18} className={isActive ? "text-white" : "text-slate-400"} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Quick Escape button back to Store */}
      <div className="p-4 border-t border-slate-800">
        <Link
          id="sidebar-backstore"
          to="/"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-slate-800 text-xs font-semibold text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
        >
          <Undo2 size={14} />
          <span>Exit Administrative portal</span>
        </Link>
      </div>

    </aside>
  );
};

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, User, Mail, Lock, Phone, MapPin, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";

export const Register: React.FC = () => {
  const { register, error, clearError } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState("user");
  const [submitting, setSubmitting] = useState(false);
  const [valError, setValError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setValError(null);
    clearError();

    if (!name || !email || !password || !phone) {
      setValError("Please supply all required fields (Name, Email, Password, and Phone)");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        email,
        passwordHash: password, // matched to authController key or auto hashed
        password,
        phone,
        address,
        role
      };
      const user = await register(payload);
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      console.warn("Registration operation error", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-10 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="text-3xl font-black bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent tracking-tight">
          RentEase
        </Link>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
          Create Your Rental Account
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300 transition">
            Sign in here
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-6 border border-slate-700/65 shadow-2xl rounded-2xl sm:px-10">
          
          <form className="space-y-4" onSubmit={handleRegister}>
            
            {/* Dynamic errors */}
            {(error || valError) && (
              <div className="rounded-xl bg-rose-950/40 border border-rose-900/40 p-4 text-rose-300 flex items-start gap-2.5 text-xs">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{valError || error}</span>
              </div>
            )}

            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-lg">
              <button
                id="role-user"
                type="button"
                onClick={() => setRole("user")}
                className={`py-1.5 text-xs font-semibold rounded-md transition ${role === "user" ? "bg-emerald-600 text-white" : "text-slate-400"}`}
              >
                Customer Account
              </button>
              <button
                id="role-admin"
                type="button"
                onClick={() => setRole("admin")}
                className={`py-1.5 text-xs font-semibold rounded-md transition ${role === "admin" ? "bg-rose-700 text-white" : "text-slate-400"}`}
              >
                Platform Admin
              </button>
            </div>

            {/* Name */}
            <div>
              <label htmlFor="reg-name" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Full Name *
              </label>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <User size={15} />
                </span>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.0 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="John Doe"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Email Address *
              </label>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail size={15} />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.0 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="reg-phone" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Contact Phone *
              </label>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Phone size={15} />
                </span>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.0 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="+1 (555) 019-2834"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Password *
              </label>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Lock size={15} />
                </span>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.0 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <label htmlFor="reg-address" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Default Delivery Address
              </label>
              <div className="mt-1 relative rounded-lg shadow-sm">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <MapPin size={15} />
                </span>
                <input
                  id="reg-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.0 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="123 Maple St, apartment 4B"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                id="btn-submit-register"
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-emerald-550 disabled:opacity-50 transition shadow-md"
              >
                <UserPlus size={16} />
                <span>{submitting ? "Creating Account..." : "Register & Start Renting"}</span>
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

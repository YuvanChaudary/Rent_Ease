import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, KeyRound, Mail, AlertCircle, ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";

export const Login: React.FC = () => {
  const { login, error, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    if (!email || !password) {
      setValidationError("Please fill out both email and password fields");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      console.warn("Credential check failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="text-3xl font-black bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent tracking-tight">
          RentEase
        </Link>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-white">
          Sign In To Access Your Rentals
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Or{" "}
          <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300 transition">
            create a new rental account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-6 border border-slate-700/65 shadow-2xl rounded-2xl sm:px-10">
          
          <form className="space-y-5" onSubmit={handleLogin}>
            
            {/* Dynamic Errors display */}
            {(error || validationError) && (
              <div className="rounded-xl bg-rose-950/40 border border-rose-900/40 p-4 text-rose-300 flex items-start gap-2.5 text-xs">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{validationError || error}</span>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label htmlFor="email-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Email Address
              </label>
              <div className="mt-1.5 relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail size={16} />
                </div>
                <input
                  id="email-input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <div className="mt-1.5 relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <KeyRound size={16} />
                </div>
                <input
                  id="password-input"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                id="btn-submit-login"
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition"
              >
                <LogIn size={16} />
                <span>{submitting ? "Signing In..." : "Complete Sign In"}</span>
              </button>
            </div>
          </form>

          {/* Quick Demo Assist Section */}
          <div className="mt-6 pt-6 border-t border-slate-700/60 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">
              Developer sandbox quick login
            </span>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                id="btn-demo-admin"
                type="button"
                onClick={() => quickFill("admin@rentease.com")}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-800 text-xs text-rose-300 hover:bg-rose-950/20 transition font-medium"
              >
                <ShieldAlert size={14} />
                <span>Demo Admin</span>
              </button>
              <button
                id="btn-demo-user"
                type="button"
                onClick={() => quickFill("customer@rentease.com")}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:bg-slate-700/30 transition font-medium"
              >
                <span>Demo Customer</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mt-3 font-mono">
              Note: Both sandbox profiles use "password123" to authorize.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

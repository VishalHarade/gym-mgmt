"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Dumbbell, User, Lock, Eye, EyeOff, AlertCircle, Info, KeyRound } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Check if redirect query exists
  const redirectPath = searchParams.get("from") || "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed. Please verify credentials.");
      }

      // Successful login
      router.replace(redirectPath);
      router.refresh();
    } catch (err: any) {
      console.error("Login Error:", err);
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 px-4 select-none relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-zinc-900/40 border border-zinc-850 backdrop-blur-xl rounded-3xl p-8 shadow-2xl relative z-10 flex flex-col items-center">
        {/* Branding header */}
        <div className="mb-8 text-center flex flex-col items-center">
          <div className="p-3.5 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20 mb-4 scale-95 hover:scale-100 transition-all">
            <Dumbbell className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Welcome to GymFlow</h2>
          <p className="text-zinc-500 text-sm mt-1">Gym Management Platform - Admin Access</p>
        </div>

        {/* Credentials Alert */}
        <div className="w-full p-3.5 bg-blue-950/20 border border-blue-900/30 rounded-2xl text-blue-300 text-xs flex gap-2.5 mb-6">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-400" />
          <div>
            <span className="font-semibold block mb-0.5">Default Admin Credentials</span>
            If you are running this for the first time, use username <code className="bg-blue-900/30 px-1 py-0.5 rounded text-blue-200 font-bold font-mono">admin</code> and password <code className="bg-blue-900/30 px-1 py-0.5 rounded text-blue-200 font-bold font-mono">admin123</code>.
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="w-full p-4 bg-red-950/40 border border-red-900/30 rounded-2xl text-red-300 text-xs flex gap-3 mb-6 items-start">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          {/* Username */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-550">
                <User className="w-4.5 h-4.5" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. admin"
                disabled={loading}
                className="w-full pl-10.5 pr-4 py-3.5 bg-zinc-950 border border-zinc-800 rounded-2xl text-zinc-150 placeholder-zinc-700 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-550">
                <Lock className="w-4.5 h-4.5" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className="w-full pl-10.5 pr-12 py-3.5 bg-zinc-950 border border-zinc-800 rounded-2xl text-zinc-150 placeholder-zinc-700 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-550 hover:text-zinc-300 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-all cursor-pointer hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-blue-500/20 mt-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                Sign In to Dashboard
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-zinc-950" />}>
      <LoginForm />
    </Suspense>
  );
}

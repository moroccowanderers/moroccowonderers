"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Lock, Mountain } from "lucide-react";

export function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0F1012] px-5 py-12 text-white">
      {/* Subtle atmospheric glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-[#B06C4E]/15 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[360px] w-[420px] rounded-full bg-white/5 blur-[110px]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5 shadow-lg backdrop-blur-md">
            <Mountain className="h-5 w-5 text-[#E5B89B]" strokeWidth={1.6} />
          </div>
          <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.24em] text-zinc-400">
            Morocco Wanderers
          </p>
          <h1 className="mt-1.5 font-serif text-3xl text-white">
            Admin Studio
          </h1>
          <p className="mt-2 text-xs text-zinc-400">
            Private content &amp; expedition management portal
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#17181C]/90 p-7 sm:p-8 shadow-2xl backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                Admin Email
              </span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="moroccowanderers01@gmail.com"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0F1012] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#B06C4E] focus:outline-none transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                Password
              </span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0F1012] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#B06C4E] focus:outline-none transition-colors"
              />
            </label>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#111113] transition-all hover:bg-[#F3EFEA] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-[11px] text-zinc-500">
          Authorized personnel only · Protected session
        </p>
      </div>
    </div>
  );
}

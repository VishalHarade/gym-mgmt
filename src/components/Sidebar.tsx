"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  CreditCard,
  Dumbbell,
  ScanLine,
  LogOut,
  Menu,
  X,
} from "lucide-react";

interface SidebarProps {
  adminName?: string;
}

const menuItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Register Member", href: "/register", icon: UserPlus },
  { name: "Members Directory", href: "/members", icon: Users },
  { name: "Plans & Payments", href: "/billing", icon: CreditCard },
];

export default function Sidebar({ adminName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) => pathname.startsWith(href);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const initials = (adminName || "Admin")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const nav = (
    <>
      {/* Brand */}
      <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
        <div className="p-2 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
          <Dumbbell className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight tracking-tight text-white">GymFlow</h1>
          <p className="text-xs text-zinc-500 font-semibold">Admin Panel</p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const Active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group cursor-pointer ${
                Active
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/10"
                  : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                  Active ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"
                }`}
              />
              {item.name}
            </Link>
          );
        })}

        {/* Divider + Kiosk link (opens the public self-service terminal) */}
        <div className="pt-4 mt-4 border-t border-zinc-800/60">
          <Link
            href="/inout"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100 transition-all group cursor-pointer"
          >
            <ScanLine className="w-5 h-5 text-zinc-500 group-hover:text-zinc-300" />
            Open Check-In Kiosk
          </Link>
        </div>
      </nav>

      {/* Admin profile + logout */}
      <div className="p-4 border-t border-zinc-800 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-200 truncate">{adminName || "Administrator"}</p>
            <p className="text-[11px] text-zinc-500">Signed in</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-red-950/60 hover:text-red-300 border border-zinc-700 hover:border-red-900/60 text-zinc-300 text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
        >
          {loggingOut ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <LogOut className="w-4 h-4" />
          )}
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600 rounded-lg text-white">
            <Dumbbell className="w-5 h-5" />
          </div>
          <span className="font-bold text-white">GymFlow</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 text-zinc-300 hover:text-white cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 bg-zinc-900 border-r border-zinc-800 text-zinc-100 flex flex-col h-full">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {nav}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 bg-zinc-900 border-r border-zinc-800 text-zinc-100 flex-col h-screen shrink-0 sticky top-0">
        {nav}
      </aside>
    </>
  );
}

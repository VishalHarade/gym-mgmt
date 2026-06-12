"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UserPlus, Users, Dumbbell } from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Register Member",
      href: "/register",
      icon: UserPlus,
    },
    {
      name: "Members Directory",
      href: "/members",
      icon: Users,
    },
  ];

  // Also support root page mapping to dashboard
  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 bg-zinc-900 border-r border-zinc-800 text-zinc-100 flex flex-col h-screen shrink-0 sticky top-0">
      {/* Brand area */}
      <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
        <div className="p-2 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
          <Dumbbell className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight tracking-tight text-white">
            GymFlow
          </h1>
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
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-zinc-800 text-center text-xs text-zinc-500 font-medium">
        GymFlow Manager v1.0.0
      </div>
    </aside>
  );
}

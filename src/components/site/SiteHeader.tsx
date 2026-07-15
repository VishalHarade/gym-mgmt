"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Dumbbell, ScanLine, LogIn, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Why GymFlow", href: "/#why" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Dumbbell className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white">GymFlow</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/inout"
            className="flex items-center gap-2 py-2 px-4 rounded-xl text-sm font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition-all"
          >
            <ScanLine className="w-4 h-4" />
            Kiosk
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-2 py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 hover:scale-[1.02]"
          >
            <LogIn className="w-4 h-4" />
            Admin Login
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 text-zinc-300 hover:text-white cursor-pointer"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-zinc-800/80 bg-zinc-950 px-5 py-4 space-y-1">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-2.5 text-sm font-medium text-zinc-300 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-zinc-800/80 flex flex-col gap-2">
            <Link
              href="/inout"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800"
            >
              <ScanLine className="w-4 h-4" />
              Open Kiosk
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 text-white text-sm font-semibold justify-center"
            >
              <LogIn className="w-4 h-4" />
              Admin Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

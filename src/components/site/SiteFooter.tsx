import React from "react";
import Link from "next/link";
import { Dumbbell } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950">
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="p-2 bg-blue-600 rounded-xl text-white">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white">GymFlow</span>
            </div>
            <p className="text-sm text-zinc-500 leading-relaxed">
              QR-code gym management with photo check-in verification and real-time attendance tracking.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">Product</h4>
              <ul className="space-y-2 text-zinc-500">
                <li><Link href="/#features" className="hover:text-zinc-200 transition-colors">Features</Link></li>
                <li><Link href="/#how-it-works" className="hover:text-zinc-200 transition-colors">How it works</Link></li>
                <li><Link href="/#why" className="hover:text-zinc-200 transition-colors">Why GymFlow</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">Access</h4>
              <ul className="space-y-2 text-zinc-500">
                <li><Link href="/login" className="hover:text-zinc-200 transition-colors">Admin Login</Link></li>
                <li><Link href="/inout" className="hover:text-zinc-200 transition-colors">Check-In Kiosk</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-600">
          <p>© {new Date().getFullYear()} GymFlow. All rights reserved.</p>
          <p>Built for gyms that value speed and security at the door.</p>
        </div>
      </div>
    </footer>
  );
}

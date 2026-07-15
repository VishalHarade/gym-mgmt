import React from "react";
import Link from "next/link";
import {
  QrCode,
  Camera,
  ScanLine,
  Activity,
  Users,
  FileDown,
  ShieldCheck,
  ArrowRight,
  LogIn,
  Zap,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "Photo registration",
    desc: "Capture each member's portrait from the webcam at sign-up. Their face becomes part of their profile.",
  },
  {
    icon: QrCode,
    title: "Instant QR cards",
    desc: "Every member gets a unique QR membership card, printable or shown from their phone.",
  },
  {
    icon: ShieldCheck,
    title: "Face verification",
    desc: "When a member scans, their photo pops up on the kiosk so staff can confirm the person matches the card.",
  },
  {
    icon: Activity,
    title: "Real-time dashboard",
    desc: "See exactly who's inside right now, with a live check-in/out stream that updates every few seconds.",
  },
  {
    icon: Users,
    title: "Member management",
    desc: "Search, filter, edit, and deactivate members. Inactive members are blocked at the door automatically.",
  },
  {
    icon: FileDown,
    title: "Attendance export",
    desc: "Download a clean CSV of every check-in and check-out for payroll, audits, or your own reports.",
  },
];

const steps = [
  {
    n: "01",
    title: "Register the member",
    desc: "Enter their name, phone, age and address, then snap a photo from the camera. A QR card is generated instantly.",
    icon: Camera,
  },
  {
    n: "02",
    title: "They scan at the door",
    desc: "Members hold their QR card to the kiosk camera. GymFlow toggles them in or out and shows their photo for verification.",
    icon: ScanLine,
  },
  {
    n: "03",
    title: "You track everything",
    desc: "The admin dashboard shows who's inside in real time, and you can export the full attendance history any time.",
    icon: Activity,
  },
];

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-blue-600/15 blur-[130px] rounded-full pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 md:px-8 pt-20 pb-16 md:pt-28 md:pb-24 text-center">
          <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold mb-6">
            <Zap className="w-3.5 h-3.5" />
            QR check-in with photo verification
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            The smart way to run
            <br />
            your gym&apos;s front desk
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-zinc-400 leading-relaxed">
            GymFlow registers members with a photo, hands them a QR membership card, and tracks
            every check-in and check-out in real time — so you always know who&apos;s in the building.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/login"
              className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-7 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all shadow-lg shadow-blue-500/25 hover:scale-[1.02]"
            >
              <LogIn className="w-4.5 h-4.5" />
              Open Admin Dashboard
            </Link>
            <Link
              href="/inout"
              className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-7 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold transition-all hover:scale-[1.02]"
            >
              <ScanLine className="w-4.5 h-4.5" />
              Launch Check-In Kiosk
            </Link>
          </div>
          <p className="mt-5 text-xs text-zinc-600">
            Default admin login — username <span className="font-mono text-zinc-400">admin</span>, password{" "}
            <span className="font-mono text-zinc-400">admin123</span>
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-5 md:px-8 py-16 md:py-20 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Everything the front desk needs
          </h2>
          <p className="mt-4 text-zinc-400">
            One admin panel handles registration, check-ins, and reporting — no per-member logins, no clutter.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 hover:bg-zinc-900 transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5.5 h-5.5 text-blue-400" />
                </div>
                <h3 className="font-bold text-white mb-1.5">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-zinc-800/60 bg-zinc-900/20 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-16 md:py-20">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              Up and running in three steps
            </h2>
            <p className="mt-4 text-zinc-400">From walk-in to tracked member in under a minute.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.n} className="relative bg-zinc-900 border border-zinc-800 rounded-2xl p-7">
                  <span className="text-5xl font-extrabold text-zinc-800 absolute top-5 right-6 select-none">
                    {s.n}
                  </span>
                  <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white mb-5 shadow-lg shadow-blue-500/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{s.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why */}
      <section id="why" className="max-w-6xl mx-auto px-5 md:px-8 py-16 md:py-20 scroll-mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              Built for security and speed
            </h2>
            <p className="mt-4 text-zinc-400 leading-relaxed">
              A QR code alone can be shared or borrowed. GymFlow pairs every scan with the member&apos;s
              registered photo, so your staff can catch shared cards in a glance — without slowing the line down.
            </p>
            <ul className="mt-7 space-y-3.5">
              {[
                "One secure admin account — you stay in full control",
                "Photo shown on every scan to stop card-sharing",
                "Live count of who's currently inside the gym",
                "Members you deactivate are blocked at the door instantly",
                "Full attendance history, exportable to CSV",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                  <span className="text-sm text-zinc-300">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* CTA card */}
          <div className="bg-gradient-to-br from-blue-600/15 to-zinc-900 border border-blue-500/20 rounded-3xl p-8 md:p-10">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white mb-6 shadow-lg shadow-blue-500/25">
              <QrCode className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Ready to try it?</h3>
            <p className="text-zinc-400 mb-7">
              Sign in to the admin dashboard, register your first member, and print their QR card in seconds.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                href="/login"
                className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all shadow-lg shadow-blue-500/20 hover:scale-[1.02]"
              >
                Get started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/inout"
                className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold transition-all"
              >
                <ScanLine className="w-4 h-4" />
                See the kiosk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

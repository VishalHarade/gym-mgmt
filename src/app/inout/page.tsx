"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  QrCode,
  ArrowLeftRight,
  Clock,
  LayoutDashboard,
  CheckCircle2,
  LogOut,
  LogIn,
  AlertTriangle,
  User,
  Zap,
} from "lucide-react";
import QRScanner from "@/components/QRScanner";

interface SimpleMember {
  id: string;
  name: string;
  phone: string;
  status: string;
}

interface LastScan {
  action: "CHECK_IN" | "CHECK_OUT";
  memberName: string;
  memberPhone: string;
  memberGender: string;
  memberPhoto: string | null;
  timestamp: Date;
  message: string;
}

export default function InOutKioskPage() {
  const [members, setMembers] = useState<SimpleMember[]>([]);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  const [scanMessage, setScanMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  const [lastScan, setLastScan] = useState<LastScan | null>(null);

  // Simulator states
  const [selectedSimMemberId, setSelectedSimMemberId] = useState("");
  const [manualScanText, setManualScanText] = useState("");
  const [simulating, setSimulating] = useState(false);

  // Fetch members list for simulator
  const fetchKioskMembers = async () => {
    try {
      const response = await fetch("/api/members");
      if (response.ok) {
        const data = await response.json();
        setMembers(data.filter((m: SimpleMember) => m.status === "ACTIVE"));
      }
    } catch (error) {
      console.error("Error fetching members for kiosk simulator:", error);
    }
  };

  useEffect(() => {
    fetchKioskMembers();

    // Clock update
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setCurrentDate(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);

    return () => clearInterval(timer);
  }, []);

  // Handle scanned QR code
  const handleQRScan = async (scanData: string) => {
    if (!scanData) return;
    setScanMessage(null);

    try {
      const response = await fetch("/api/attendance/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanData }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process scan.");
      }

      const action = data.action; // "CHECK_IN" or "CHECK_OUT"
      const member = data.member;

      // Update last scan monitor
      setLastScan({
        action,
        memberName: member.name,
        memberPhone: member.phone,
        memberGender: member.gender,
        memberPhoto: member.photo ?? null,
        timestamp: new Date(),
        message: data.message,
      });

      setScanMessage({
        text: data.message,
        type: "success",
      });

      // Clear scan success overlay after 6 seconds to keep screen clean
      setTimeout(() => {
        setScanMessage((prev) => (prev?.type === "success" ? null : prev));
      }, 6000);
    } catch (err: any) {
      console.error(err);
      setScanMessage({
        text: err.message || "Invalid or unrecognized QR code format.",
        type: "error",
      });
    }
  };

  const handleSimulateScan = async (memberId: string) => {
    if (!memberId) return;
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    setSimulating(true);
    const mockQRValue = `gym_mgmt_member:${member.id}:${member.phone}`;
    await handleQRScan(mockQRValue);
    setSimulating(false);
  };

  const handleManualScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualScanText.trim()) return;

    setSimulating(true);
    await handleQRScan(manualScanText.trim());
    setManualScanText("");
    setSimulating(false);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-zinc-950 text-zinc-100 relative overflow-hidden">
      {/* Kiosk Header */}
      <header className="px-8 py-5 border-b border-zinc-900 bg-zinc-900/30 backdrop-blur-md flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-500/20">
            <ArrowLeftRight className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight text-white">
              GymFlow Check-In Kiosk
            </h1>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
              Self-Service Entry Terminal
            </p>
          </div>
        </div>

        {/* Live Clock */}
        <div className="hidden md:flex items-center gap-4 border-l border-zinc-800 pl-6">
          <div className="flex items-center gap-2 text-zinc-400">
            <Clock className="w-4.5 h-4.5 text-blue-500" />
            <span className="text-xs font-semibold">{currentDate}</span>
          </div>
          <span className="text-xl font-bold font-mono tracking-tight text-white">
            {currentTime}
          </span>
        </div>

        {/* Admin Link */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2 py-2 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-bold transition-all cursor-pointer hover:scale-[1.02]"
        >
          <LayoutDashboard className="w-4 h-4 text-blue-400" />
          Admin Panel
        </Link>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 p-8 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8 items-start z-10">
        {/* Left Console: Scanner (3/5 span on large screens) */}
        <div className="lg:col-span-3 space-y-6">
          {scanMessage && (
            <div
              className={`p-4 rounded-2xl border flex items-start gap-3 transition-all animate-bounce ${
                scanMessage.type === "success"
                  ? "bg-green-950/40 border-green-800/60 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.15)]"
                  : "bg-red-950/40 border-red-800/60 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.15)]"
              }`}
            >
              {scanMessage.type === "success" ? (
                <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-red-400 shrink-0" />
              )}
              <span className="text-sm font-semibold leading-relaxed">
                {scanMessage.text}
              </span>
            </div>
          )}

          {/* Scanner view */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col items-center">
            <h3 className="font-bold text-zinc-100 flex items-center gap-2 mb-6 self-start">
              <QrCode className="w-5 h-5 text-blue-500" />
              Align QR Code in Camera view
            </h3>
            <QRScanner onScan={handleQRScan} isScanning={true} />
          </div>
        </div>

        {/* Right Console: Last scan details & Simulator (2/5 span) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Last Scan HUD */}
          <div className="bg-zinc-900 border border-zinc-850 rounded-3xl p-6 shadow-xl min-h-[300px] flex flex-col">
            <h3 className="font-bold text-zinc-100 text-sm uppercase tracking-wider mb-4 border-b border-zinc-850 pb-3">
              Scan HUD Monitor
            </h3>

            {!lastScan ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-zinc-650">
                <ArrowLeftRight className="w-12 h-12 mb-3 text-zinc-700 animate-pulse" />
                <p className="text-sm font-bold">Kiosk Standby Mode</p>
                <p className="text-xs text-zinc-600 max-w-xs mt-1">
                  Ready to scan. Present a membership QR code to check in or check out.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between">
                {/* Visual Action Indicator */}
                <div
                  className={`p-6 rounded-2xl border flex flex-col items-center justify-center text-center mb-6 shadow-inner ${
                    lastScan.action === "CHECK_IN"
                      ? "bg-green-950/30 border-green-800/40 text-green-300 shadow-[0_0_15px_rgba(34,197,94,0.05)]"
                      : "bg-amber-950/30 border-amber-800/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.05)]"
                  }`}
                >
                  {/* Member portrait for staff identity verification */}
                  <div
                    className={`relative w-32 h-32 rounded-full overflow-hidden mb-4 border-4 ${
                      lastScan.action === "CHECK_IN" ? "border-green-500/60" : "border-amber-500/60"
                    } shadow-lg`}
                  >
                    {lastScan.memberPhoto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={lastScan.memberPhoto}
                        alt={lastScan.memberName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-500">
                        <User className="w-14 h-14" />
                      </div>
                    )}
                    <div
                      className={`absolute bottom-0 inset-x-0 py-1 flex items-center justify-center ${
                        lastScan.action === "CHECK_IN" ? "bg-green-600/90" : "bg-amber-600/90"
                      }`}
                    >
                      {lastScan.action === "CHECK_IN" ? (
                        <LogIn className="w-4 h-4 text-white" />
                      ) : (
                        <LogOut className="w-4 h-4 text-white" />
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest">
                    {lastScan.action === "CHECK_IN" ? "Checked In" : "Checked Out"}
                  </span>
                  <h4 className="text-2xl font-bold text-white mt-1">
                    {lastScan.memberName}
                  </h4>
                </div>

                {/* Details */}
                <div className="space-y-3.5 text-sm">
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2.5">
                    <span className="text-xs text-zinc-500 font-semibold uppercase">
                      Phone Number
                    </span>
                    <span className="font-mono text-zinc-300 font-semibold">
                      {lastScan.memberPhone}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-zinc-850 pb-2.5">
                    <span className="text-xs text-zinc-500 font-semibold uppercase">
                      Gender
                    </span>
                    <span
                      className={`text-xs font-bold uppercase ${
                        lastScan.memberGender === "MALE"
                          ? "text-sky-400"
                          : lastScan.memberGender === "FEMALE"
                          ? "text-pink-400"
                          : "text-amber-400"
                      }`}
                    >
                      {lastScan.memberGender}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-zinc-500 font-semibold uppercase">
                      Timestamp
                    </span>
                    <span className="font-mono text-xs text-zinc-400 font-semibold">
                      {lastScan.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Simulator Panel */}
          <div className="bg-zinc-900/40 border border-zinc-850 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-zinc-300 text-sm uppercase tracking-wider flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Kiosk Simulator
            </h3>
            <p className="text-[11px] text-zinc-500">
              Allows check-in simulation directly from the kiosk client interface.
            </p>

            <div className="space-y-2.5">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                Simulate Client Scan
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedSimMemberId}
                  onChange={(e) => setSelectedSimMemberId(e.target.value)}
                  disabled={simulating || members.length === 0}
                  className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-450 focus:outline-none focus:border-blue-500 text-xs appearance-none cursor-pointer"
                >
                  <option value="">-- Choose Member --</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.phone})
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleSimulateScan(selectedSimMemberId)}
                  disabled={simulating || !selectedSimMemberId}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
                >
                  Scan
                </button>
              </div>
            </div>

            <form onSubmit={handleManualScanSubmit} className="space-y-2.5">
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                Submit Raw Barcode Text
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. gym_mgmt_member:id:phone"
                  value={manualScanText}
                  onChange={(e) => setManualScanText(e.target.value)}
                  disabled={simulating}
                  className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-150 placeholder-zinc-700 text-xs focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={simulating || !manualScanText.trim()}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-755 border border-zinc-700 text-zinc-350 rounded-xl text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

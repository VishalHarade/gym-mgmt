"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  Users,
  Zap,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  QrCode,
  Sparkles,
  ArrowUpDown,
  History,
  TrendingUp,
  Download,
} from "lucide-react";
import QRScanner from "@/components/QRScanner";

interface StatInfo {
  totalInside: number;
  maleInside: number;
  femaleInside: number;
  otherInside: number;
}

interface ActivityLog {
  id: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  memberGender: string;
  memberPhoto: string | null;
  checkInTime: string;
  checkOutTime: string | null;
  status: string;
  updatedAt: string;
}

interface SimpleMember {
  id: string;
  name: string;
  phone: string;
  status: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<StatInfo>({
    totalInside: 0,
    maleInside: 0,
    femaleInside: 0,
    otherInside: 0,
  });
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [members, setMembers] = useState<SimpleMember[]>([]);

  const [loading, setLoading] = useState(true);
  const [scanMessage, setScanMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  // Simulator states
  const [selectedSimMemberId, setSelectedSimMemberId] = useState("");
  const [manualScanText, setManualScanText] = useState("");
  const [simulating, setSimulating] = useState(false);

  // Fetch live statistics and activity log
  const fetchStatsAndLogs = async () => {
    try {
      const response = await fetch("/api/attendance/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setLogs(data.recentLogs);
      }
    } catch (error) {
      console.error("Error fetching attendance stats:", error);
    }
  };

  // Fetch members list for the simulator dropdown
  const fetchSimMembers = async () => {
    try {
      const response = await fetch("/api/members");
      if (response.ok) {
        const data = await response.json();
        // Only active members can check in
        setMembers(data.filter((m: SimpleMember) => m.status === "ACTIVE"));
      }
    } catch (error) {
      console.error("Error fetching members for simulator:", error);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchStatsAndLogs(), fetchSimMembers()]);
      setLoading(false);
    };
    initData();

    // Set up polling to refresh stats and activity feed every 3 seconds
    const interval = setInterval(fetchStatsAndLogs, 3000);
    return () => clearInterval(interval);
  }, []);

  // Process a scanned QR code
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

      // Show success message
      setScanMessage({
        text: `${data.action === "CHECK_IN" ? "Checked In" : "Checked Out"}: ${
          data.member.name
        } (${data.member.gender}) successfully!`,
        type: "success",
      });

      // Instantly refresh statistics
      fetchStatsAndLogs();
    } catch (err: any) {
      console.error(err);
      setScanMessage({
        text: err.message || "Invalid or unrecognized scan data.",
        type: "error",
      });
    }
  };

  // Simulate scanning a member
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

  const formatTime = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch (e) {
      return timeStr;
    }
  };

  return (
    <div className="flex-1 p-8 md:p-12 w-full max-w-6xl mx-auto flex flex-col">
      {/* Title */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-500 animate-pulse" />
            Live Check-In Monitor
          </h2>
          <p className="text-zinc-400 mt-2">
            Real-time gym status tracker. Scan client QR codes to toggle attendance check-ins.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-center">
          <a
            href="/api/attendance/export"
            download
            className="flex items-center gap-2 py-2 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-bold transition-all cursor-pointer hover:scale-[1.02]"
          >
            <Download className="w-4 h-4 text-blue-400" />
            Export CSV
          </a>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold rounded-full">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-ping" />
            Live Connection Active
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-zinc-800 border-t-blue-500 rounded-full animate-spin mb-4" />
          <p className="text-zinc-550 text-sm font-semibold">Loading dashboard metrics...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column: Scanner Panel (2/5 span) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Scan Notification Overlay */}
            {scanMessage && (
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 transition-all animate-bounce ${
                  scanMessage.type === "success"
                    ? "bg-green-950/40 border-green-800/60 text-green-300"
                    : "bg-red-950/40 border-red-800/60 text-red-300"
                }`}
              >
                {scanMessage.type === "success" ? (
                  <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                )}
                <span className="text-sm font-medium">{scanMessage.text}</span>
              </div>
            )}

            {/* Scanner Card */}
            <div className="bg-zinc-900 border border-zinc-850 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-zinc-100 flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-blue-500" />
                  QR Scanner View
                </h3>
              </div>
              <QRScanner onScan={handleQRScan} isScanning={true} />
            </div>

            {/* Simulator Control */}
            <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="font-bold text-zinc-300 text-sm uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                Scanner Simulator
              </h3>
              <p className="text-xs text-zinc-500">
                Use the simulation panel to test check-in/out events without a camera or physical QR code.
              </p>

              {/* Select Member Sim */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-400">
                  Select Member to Simulate Scan
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedSimMemberId}
                    onChange={(e) => setSelectedSimMemberId(e.target.value)}
                    disabled={simulating || members.length === 0}
                    className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-350 focus:outline-none focus:border-blue-500 text-xs appearance-none cursor-pointer"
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

              {/* Manual Input Sim */}
              <form onSubmit={handleManualScanSubmit} className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-400">
                  Submit Raw Barcode Text
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. gym_mgmt_member:id:phone"
                    value={manualScanText}
                    onChange={(e) => setManualScanText(e.target.value)}
                    disabled={simulating}
                    className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-blue-500 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={simulating || !manualScanText.trim()}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-755 border border-zinc-700 text-zinc-300 rounded-xl text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Live Statistics & Log (3/5 span) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Stats Metrics Grid */}
            <div className="grid grid-cols-3 gap-4">
              {/* Inside Count */}
              <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 text-zinc-400 group-hover:scale-110 transition-transform">
                  <Users className="w-24 h-24" />
                </div>
                <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  Inside Gym
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-white tracking-tight">
                    {stats.totalInside}
                  </span>
                  <span className="text-xs text-zinc-500 font-medium">active</span>
                </div>
                <div className="mt-2 text-[10px] font-semibold text-blue-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                  Live Counter
                </div>
              </div>

              {/* Male Count */}
              <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div className="text-sky-500 text-xs font-bold uppercase tracking-wider">
                  Males
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-sky-400 tracking-tight">
                    {stats.maleInside}
                  </span>
                  <span className="text-xs text-zinc-500 font-medium">checked in</span>
                </div>
                <div className="mt-3 bg-zinc-950 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-sky-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${
                        stats.totalInside > 0
                          ? (stats.maleInside / stats.totalInside) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* Female Count */}
              <div className="bg-zinc-900 border border-zinc-850 p-5 rounded-2xl shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div className="text-pink-500 text-xs font-bold uppercase tracking-wider">
                  Females
                </div>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-pink-400 tracking-tight">
                    {stats.femaleInside}
                  </span>
                  <span className="text-xs text-zinc-500 font-medium">checked in</span>
                </div>
                <div className="mt-3 bg-zinc-950 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-pink-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${
                        stats.totalInside > 0
                          ? (stats.femaleInside / stats.totalInside) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Live Feed Timeline */}
            <div className="bg-zinc-900 border border-zinc-850 rounded-2xl shadow-xl flex flex-col min-h-[420px]">
              <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
                <h3 className="font-bold text-zinc-100 flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-500" />
                  Live Attendance Stream
                </h3>
                <span className="text-xs text-zinc-500 font-semibold">
                  Last 20 scans
                </span>
              </div>

              <div className="flex-1 p-5 overflow-y-auto max-h-[450px] space-y-4 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                {logs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-20 text-zinc-500">
                    <History className="w-10 h-10 mb-3 text-zinc-650" />
                    <p className="text-sm font-semibold">No attendance activity yet</p>
                    <p className="text-xs text-zinc-650 max-w-xs mt-1">
                      Scanned check-ins will display in this scrolling activity stream.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {logs.map((log) => {
                      const isCheckIn = log.status === "IN";
                      return (
                        <div
                          key={log.id}
                          className="flex items-center justify-between p-3.5 bg-zinc-950/60 border border-zinc-850/60 hover:border-zinc-800 rounded-xl transition-all"
                        >
                          <div className="flex items-center gap-3">
                            {/* Member avatar / gender badge */}
                            {log.memberPhoto ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={log.memberPhoto}
                                alt={log.memberName}
                                className="w-9 h-9 rounded-xl object-cover border border-zinc-800"
                              />
                            ) : (
                              <span
                                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs uppercase ${
                                  log.memberGender === "MALE"
                                    ? "text-sky-400 bg-sky-950/40"
                                    : log.memberGender === "FEMALE"
                                    ? "text-pink-400 bg-pink-950/40"
                                    : "text-amber-400 bg-amber-950/40"
                                }`}
                              >
                                {log.memberName.substring(0, 2)}
                              </span>
                            )}
                            <div>
                              <div className="font-semibold text-sm text-zinc-150">
                                {log.memberName}
                              </div>
                              <div className="text-[10px] text-zinc-550 flex items-center gap-1.5 mt-0.5">
                                <span>Phone: {log.memberPhone}</span>
                                <span>•</span>
                                <span>Gender: {log.memberGender}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right flex flex-col items-end gap-1.5">
                            {/* Action indicator status */}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                                isCheckIn
                                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              }`}
                            >
                              <ArrowUpDown className="w-3 h-3" />
                              {isCheckIn ? "In" : "Out"}
                            </span>
                            <div className="text-[10px] text-zinc-500 font-semibold">
                              {isCheckIn ? (
                                <span>In: {formatTime(log.checkInTime)}</span>
                              ) : (
                                <span>
                                  Out: {formatTime(log.checkOutTime || log.updatedAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

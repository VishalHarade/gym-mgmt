"use client";

import React, { useEffect, useState } from "react";
import { Users, Search, QrCode, Filter, RefreshCw, Calendar, Phone, Mail, Pencil } from "lucide-react";
import QRViewer from "@/components/QRViewer";
import EditMemberModal from "@/components/EditMemberModal";

interface Member {
  id: string;
  name: string;
  phone: string;
  gender: string;
  email: string | null;
  address: string | null;
  age: number | null;
  photo: string | null;
  faceVerificationConsent: boolean;
  joinDate: string;
  status: string;
  createdAt: string;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const fetchMembers = async () => {
    try {
      const response = await fetch("/api/members");
      if (!response.ok) {
        throw new Error("Failed to fetch members list.");
      }
      const data = await response.json();
      setMembers(data);
      setErrorMsg(null);
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred while fetching members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    fetch("/api/members")
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to fetch members list.");
        return response.json();
      })
      .then((data) => {
        if (mounted) setMembers(data);
      })
      .catch((error) => {
        if (mounted) setErrorMsg(error instanceof Error ? error.message : "Unable to fetch members.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.phone.includes(searchTerm) ||
      (member.email && member.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesGender = genderFilter === "ALL" || member.gender === genderFilter;
    const matchesStatus = statusFilter === "ALL" || member.status === statusFilter;

    return matchesSearch && matchesGender && matchesStatus;
  });

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
          } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex-1 p-8 md:p-12 w-full max-w-6xl mx-auto flex flex-col">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-500" />
            Members Directory
          </h2>
          <p className="text-zinc-400 mt-2">
            View, filter, and manage gym memberships. reprint or download QR cards for existing clients.
          </p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            fetchMembers();
          }}
          disabled={loading}
          className="self-start md:self-center flex items-center gap-2 py-2 px-4 rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filters Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 bg-zinc-900/50 border border-zinc-850 p-4 rounded-2xl">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by name, phone, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm transition-all"
          />
        </div>

        {/* Gender Filter */}
        <div className="relative">
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-350 focus:outline-none focus:border-blue-500 text-sm appearance-none cursor-pointer"
          >
            <option value="ALL">All Genders</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-zinc-500">
            <Filter className="w-4 h-4" />
          </div>
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-350 focus:outline-none focus:border-blue-500 text-sm appearance-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-zinc-500">
            <Filter className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Directory Content */}
      {errorMsg && (
        <div className="p-6 bg-red-950/20 border border-red-900/40 rounded-2xl text-red-300 text-sm text-center mb-6">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-zinc-800 border-t-blue-500 rounded-full animate-spin mb-4" />
          <p className="text-zinc-500 text-sm font-semibold">Loading members directory...</p>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 bg-zinc-900/20 border border-dashed border-zinc-850 rounded-2xl text-center p-6">
          <Users className="w-12 h-12 text-zinc-650 mb-3" />
          <p className="text-zinc-400 font-semibold mb-1">No members found</p>
          <p className="text-xs text-zinc-600 max-w-xs">
            {searchTerm || genderFilter !== "ALL" || statusFilter !== "ALL"
              ? "Try adjusting your search criteria or filter options."
              : "Start by registering your first gym member."}
          </p>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-850 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-950/60 border-b border-zinc-850 text-zinc-400 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Member Details</th>
                  <th className="py-4 px-6">Gender</th>
                  <th className="py-4 px-6">Join Date</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850/60 text-sm text-zinc-350">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-zinc-800/20 transition-colors group"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-zinc-800 bg-zinc-950 flex items-center justify-center">
                          {member.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={member.photo}
                              alt={member.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-zinc-500 uppercase">
                              {member.name.substring(0, 2)}
                            </span>
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-zinc-100">{member.name}</div>
                          <div className="flex flex-col gap-1 mt-1 text-xs text-zinc-500">
                            <span className="flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5 shrink-0" />
                              {member.phone}
                              {member.age ? <span className="text-zinc-600">· {member.age} yrs</span> : null}
                            </span>
                            {member.email && (
                              <span className="flex items-center gap-1">
                                <Mail className="w-3.5 h-3.5 shrink-0" />
                                {member.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 uppercase text-xs font-semibold tracking-wider">
                      <span
                        className={`inline-block px-2 py-1 rounded-md ${
                          member.gender === "MALE"
                            ? "text-sky-400 bg-sky-950/30"
                            : member.gender === "FEMALE"
                            ? "text-pink-400 bg-pink-950/30"
                            : "text-amber-400 bg-amber-950/30"
                        }`}
                      >
                        {member.gender}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-zinc-550" />
                        {formatDate(member.joinDate)}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          member.status === "ACTIVE"
                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                            : "bg-zinc-800 text-zinc-500 border border-zinc-700/30"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            member.status === "ACTIVE" ? "bg-green-400 animate-pulse" : "bg-zinc-650"
                          }`}
                        />
                        {member.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setEditingMember(member)}
                          className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-755 border border-zinc-700 text-zinc-300 text-xs font-medium cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                          <Pencil className="w-3.5 h-3.5 text-amber-400" />
                          Edit
                        </button>
                        <button
                          onClick={() => setSelectedMember(member)}
                          className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-755 border border-zinc-700 text-zinc-300 text-xs font-medium cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                          <QrCode className="w-4 h-4 text-blue-400" />
                          Card
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-zinc-950/40 p-4 border-t border-zinc-850 text-xs text-zinc-500 font-semibold flex items-center justify-between">
            <span>Showing {filteredMembers.length} of {members.length} registered members</span>
          </div>
        </div>
      )}

      {/* QR Reprint Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm">
            <QRViewer
              memberId={selectedMember.id}
              memberName={selectedMember.name}
              memberPhone={selectedMember.phone}
              memberPhoto={selectedMember.photo}
              onClose={() => setSelectedMember(null)}
            />
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <EditMemberModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSaved={() => {
            setEditingMember(null);
            fetchMembers();
          }}
        />
      )}
    </div>
  );
}

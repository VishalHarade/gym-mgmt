"use client";

import React, { useState } from "react";
import { X, User, Phone, Mail, MapPin, Calendar, Save, AlertTriangle, ToggleLeft, ToggleRight } from "lucide-react";
import CameraCapture from "@/components/CameraCapture";

export interface EditableMember {
  id: string;
  name: string;
  phone: string;
  gender: string;
  email: string | null;
  address: string | null;
  age: number | null;
  photo: string | null;
  faceVerificationConsent: boolean;
  status: string;
}

interface EditMemberModalProps {
  member: EditableMember;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditMemberModal({ member, onClose, onSaved }: EditMemberModalProps) {
  const [name, setName] = useState(member.name);
  const [phone, setPhone] = useState(member.phone);
  const [gender, setGender] = useState(member.gender);
  const [email, setEmail] = useState(member.email ?? "");
  const [address, setAddress] = useState(member.address ?? "");
  const [age, setAge] = useState(member.age != null ? String(member.age) : "");
  const [photo, setPhoto] = useState<string | null>(member.photo);
  const [faceVerificationConsent, setFaceVerificationConsent] = useState(member.faceVerificationConsent);
  const [status, setStatus] = useState(member.status);
  const [editingPhoto, setEditingPhoto] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async () => {
    setErrorMsg(null);
    if (!name || !phone || !gender) {
      setErrorMsg("Name, phone, and gender are required.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/members/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          gender,
          email,
          address,
          age: age ? parseInt(age, 10) : null,
          photo,
          faceVerificationConsent,
          status,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update member.");
      }
      onSaved();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const isActive = status === "ACTIVE";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-blue-500" />
            Edit Member
          </h3>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left: fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Full Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Phone *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Gender *</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full px-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 text-sm focus:outline-none focus:border-blue-500 appearance-none cursor-pointer">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Age</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input type="number" min={1} max={120} value={age} onChange={(e) => setAge(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 text-sm focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                  <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 text-sm focus:outline-none focus:border-blue-500 resize-none" />
                </div>
              </div>
            </div>

            {/* Right: photo + status */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">Photo</label>
                {editingPhoto ? (
                  <CameraCapture value={photo} onCapture={setPhoto} />
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-40 h-40 rounded-2xl overflow-hidden border-2 border-zinc-800 bg-zinc-950 flex items-center justify-center">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt={name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-14 h-14 text-zinc-700" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingPhoto(true)}
                      className="mt-3 py-2 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-semibold transition-all cursor-pointer"
                    >
                      Recapture Photo
                    </button>
                  </div>
                )}
              </div>

              {/* Status toggle */}
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Membership Status</p>
                    <p className={`text-sm font-bold mt-0.5 ${isActive ? "text-green-400" : "text-zinc-500"}`}>
                      {isActive ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStatus(isActive ? "INACTIVE" : "ACTIVE")}
                    className="cursor-pointer"
                    aria-label="Toggle status"
                  >
                    {isActive ? (
                      <ToggleRight className="w-10 h-10 text-green-500" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-zinc-600" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-zinc-600 mt-2">
                  Inactive members are blocked from checking in at the kiosk.
                </p>
                <label className="mt-4 flex items-start gap-2 border-t border-zinc-800 pt-3 text-xs leading-5 text-zinc-400">
                  <input type="checkbox" checked={faceVerificationConsent} onChange={(event) => setFaceVerificationConsent(event.target.checked)} className="mt-1 accent-emerald-500" />
                  <span>Member consents to on-device face verification at check-in.</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-800 bg-zinc-900">
          <button
            onClick={onClose}
            disabled={loading}
            className="py-2.5 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

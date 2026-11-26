"use client";

import React, { useEffect, useState } from "react";
import { UserPlus, User, Phone, Mail, MapPin, Calendar, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import QRViewer from "@/components/QRViewer";
import CameraCapture from "@/components/CameraCapture";

interface MembershipPlan {
  id: string;
  name: string;
  durationMonths: number;
  price: string | number;
  isActive: boolean;
}

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [age, setAge] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [faceVerificationConsent, setFaceVerificationConsent] = useState(false);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [planId, setPlanId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("UNPAID");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMember, setSuccessMember] = useState<{
    id: string;
    name: string;
    phone: string;
    photo: string | null;
  } | null>(null);

  useEffect(() => {
    fetch("/api/membership")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load membership packages.");
        const data = await response.json();
        const activePlans = data.plans.filter((plan: MembershipPlan) => plan.isActive);
        setPlans(activePlans);
        setPlanId(activePlans[0]?.id ?? "");
      })
      .catch((error) => setErrorMsg(error.message));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name || !phone || !gender || !planId) {
      setErrorMsg("Please fill in the required details and choose a membership package.");
      return;
    }

    if (!photo) {
      setErrorMsg("Please capture the member's photo from the camera before registering.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          gender,
          email,
          address,
          age: age ? parseInt(age, 10) : null,
          photo,
          planId,
          paymentStatus,
          faceVerificationConsent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to register member.");
      }

      setSuccessMember({
        id: data.id,
        name: data.name,
        phone: data.phone,
        photo: data.photo ?? photo,
      });

      // Reset form
      setName("");
      setPhone("");
      setGender("");
      setEmail("");
      setAddress("");
      setAge("");
      setPhoto(null);
      setPaymentStatus("UNPAID");
      setFaceVerificationConsent(false);
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-8 md:p-12 max-w-4xl mx-auto w-full flex flex-col justify-center">
      {/* Title */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <UserPlus className="w-8 h-8 text-blue-500" />
          Register New Member
        </h2>
        <p className="text-zinc-400 mt-2">
          Create a new gym membership profile. A unique QR code will be generated instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        {/* Form panel */}
        <div className="md:col-span-3 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMsg && (
              <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-red-300 text-sm flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Full Name *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="block w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
                  required
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Phone Number *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <Phone className="w-5 h-5" />
                </div>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 000-0000"
                  className="block w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
                  required
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label htmlFor="gender" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Gender *
              </label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="block w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm appearance-none cursor-pointer"
                required
              >
                <option value="" disabled className="text-zinc-600">Select Gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* Age */}
            <div>
              <label htmlFor="age" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Age
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <Calendar className="w-5 h-5" />
                </div>
                <input
                  type="number"
                  id="age"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g. 27"
                  className="block w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label htmlFor="address" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Address
              </label>
              <div className="relative">
                <div className="absolute top-3 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <MapPin className="w-5 h-5" />
                </div>
                <textarea
                  id="address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 221B Baker Street, London"
                  className="block w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm resize-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Email Address (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. john@example.com"
                  className="block w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="membership-plan" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Membership Package *
                </label>
                <select
                  id="membership-plan"
                  value={planId}
                  onChange={(event) => setPlanId(event.target.value)}
                  className="block w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
                  required
                >
                  {plans.length === 0 && <option value="">No packages available</option>}
                  {plans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} · {Number(plan.price).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="payment-status" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Fee Status *
                </label>
                <select
                  id="payment-status"
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                  className="block w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
                >
                  <option value="UNPAID">Unpaid</option>
                  <option value="PAID">Paid</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || plans.length === 0}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Register & Generate QR
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Photo Capture Panel */}
        <div className="md:col-span-2 flex flex-col bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 md:p-8">
          <h4 className="text-sm font-bold text-zinc-200 uppercase tracking-wider mb-2">
            Member Photo *
          </h4>
          <p className="text-xs text-zinc-500 mb-5">
            Capture a clear portrait from the webcam. This photo is shown to staff at the
            check-in kiosk to verify the person matches their QR code.
          </p>

          <CameraCapture value={photo} onCapture={setPhoto} />

          <label className="mt-5 flex items-start gap-3 border-t border-zinc-800 pt-4 text-xs leading-5 text-zinc-400">
            <input
              type="checkbox"
              checked={faceVerificationConsent}
              onChange={(event) => setFaceVerificationConsent(event.target.checked)}
              className="mt-1 accent-emerald-500"
            />
            <span>The member consents to face verification at check-in. Face matching runs on the kiosk device and does not store a face template.</span>
          </label>

          <div className="mt-6 pt-5 border-t border-zinc-800/60 space-y-3 text-xs text-zinc-500">
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <span>The <strong>phone number</strong> must be unique — it identifies the member alongside their ID.</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <span>A unique QR card is generated instantly and can be printed or shown from a phone.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Success Modal Overlay */}
      {successMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm">
            <div className="bg-green-950/40 border border-green-800/40 text-green-300 text-sm p-4 rounded-t-2xl flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0 animate-bounce" />
              <div>
                <p className="font-bold">Member Registered!</p>
                <p className="text-xs text-green-400/80">QR Card generated below.</p>
              </div>
            </div>
            <QRViewer
              memberId={successMember.id}
              memberName={successMember.name}
              memberPhone={successMember.phone}
              memberPhoto={successMember.photo}
              onClose={() => setSuccessMember(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

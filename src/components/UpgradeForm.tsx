"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Dumbbell, LoaderCircle } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  durationMonths: number;
  price: string | number;
}

interface UpgradeOptions {
  member: { id: string; name: string };
  plans: Plan[];
  activeSubscription: { plan: Plan; endsAt: string } | null;
  pendingRequest: boolean;
}

export default function UpgradeForm({
  initialMemberId,
  initialPhone,
}: {
  initialMemberId: string;
  initialPhone: string;
}) {
  const [memberId, setMemberId] = useState(initialMemberId);
  const [phone, setPhone] = useState(initialPhone);
  const [options, setOptions] = useState<UpgradeOptions | null>(null);
  const [planId, setPlanId] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const loadOptions = async () => {
    if (!memberId.trim() || !phone.trim()) return;
    setLoading(true);
    setError("");
    setOptions(null);
    try {
      const query = new URLSearchParams({ memberId: memberId.trim(), phone: phone.trim() });
      const response = await fetch(`/api/subscriptions/request?${query}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to verify membership.");
      setOptions(result);
      setPlanId(result.plans[0]?.id ?? "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to verify membership.");
    } finally {
      setLoading(false);
    }
  };

  const submitRequest = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/subscriptions/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, phone, planId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit request.");
      setSubmitted(true);
      setOptions((current) => current ? { ...current, pendingRequest: true } : current);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to submit request.");
    } finally {
      setLoading(false);
    }
  };

  const selectedPlan = options?.plans.find((plan) => plan.id === planId);

  return (
    <main className="min-h-screen bg-zinc-950 px-5 py-10 text-zinc-100 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <header className="mb-10 flex items-center gap-3 border-b border-zinc-800 pb-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950"><Dumbbell className="h-5 w-5" /></span>
          <div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">GymFlow member services</p><h1 className="text-xl font-semibold text-white">Upgrade membership</h1></div>
        </header>

        {submitted ? (
          <section className="border-l-2 border-emerald-400 bg-emerald-400/5 px-5 py-6">
            <CheckCircle2 className="mb-3 h-6 w-6 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">Request sent</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">The front desk will review your {selectedPlan?.name} request. Your new package becomes active after approval and payment is recorded.</p>
          </section>
        ) : (
          <>
            <p className="mb-7 max-w-lg text-sm leading-6 text-zinc-400">Verify your membership using the ID on your QR card and your registered phone number.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-zinc-400">Membership ID
                <input value={memberId} onChange={(event) => setMemberId(event.target.value)} placeholder="ID from your QR card" className="mt-1.5 block w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-xs font-medium text-zinc-400">Registered phone
                <input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" placeholder="Your phone number" className="mt-1.5 block w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-emerald-500" />
              </label>
            </div>
            {!options && <button onClick={loadOptions} disabled={loading || !memberId.trim() || !phone.trim()} className="mt-4 inline-flex items-center gap-2 rounded-md bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-white disabled:opacity-50">{loading && <LoaderCircle className="h-4 w-4 animate-spin" />}Verify membership</button>}

            {options && <section className="mt-8 border-t border-zinc-800 pt-6">
              <p className="text-xs uppercase tracking-wide text-zinc-500">Verified member</p>
              <h2 className="mt-1 text-lg font-semibold text-white">{options.member.name}</h2>
              {options.activeSubscription && <p className="mt-1 text-sm text-zinc-400">Current: {options.activeSubscription.plan.name}, through {new Date(options.activeSubscription.endsAt).toLocaleDateString()}</p>}
              {options.pendingRequest ? <p className="mt-5 border-l-2 border-amber-400 px-3 py-2 text-sm text-amber-200">You already have a request waiting for review.</p> : options.plans.length === 0 ? <p className="mt-5 text-sm text-zinc-400">No upgrade packages are available right now.</p> : <>
                <fieldset className="mt-6 space-y-2">
                  <legend className="mb-3 text-xs font-medium text-zinc-400">Choose a package</legend>
                  {options.plans.map((plan) => <label key={plan.id} className={`flex cursor-pointer items-center justify-between gap-4 border px-4 py-3 ${planId === plan.id ? "border-emerald-500 bg-emerald-500/5" : "border-zinc-800 bg-zinc-900"}`}>
                    <span className="flex items-center gap-3"><input type="radio" name="membership-plan" value={plan.id} checked={planId === plan.id} onChange={() => setPlanId(plan.id)} className="accent-emerald-500" /><span><span className="block text-sm font-semibold text-white">{plan.name}</span><span className="text-xs text-zinc-500">{plan.durationMonths} months</span></span></span>
                    <span className="text-sm font-medium text-zinc-200">{Number(plan.price).toFixed(2)}</span>
                  </label>)}
                </fieldset>
                <button onClick={submitRequest} disabled={loading || !planId} className="mt-5 inline-flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50">{loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}Request upgrade</button>
              </>}
            </section>}
          </>
        )}
        {error && <p role="alert" className="mt-5 text-sm text-rose-300">{error}</p>}
      </div>
    </main>
  );
}
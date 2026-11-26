"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { AlertTriangle, Bell, Check, Clock3, CreditCard, PackagePlus, RefreshCw, UserRound } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  durationMonths: number;
  price: string | number;
  isActive: boolean;
}

interface MemberChoice {
  id: string;
  name: string;
  phone: string;
}

interface Subscription {
  id: string;
  amount: string | number;
  paymentStatus: string;
  startsAt: string;
  endsAt: string;
  member: MemberChoice;
  plan: Plan;
}

interface UpgradeRequest {
  id: string;
  createdAt: string;
  member: MemberChoice;
  plan: Plan;
}

interface MembershipData {
  plans: Plan[];
  subscriptions: Subscription[];
  requests: UpgradeRequest[];
  members: MemberChoice[];
}

const emptyData: MembershipData = { plans: [], subscriptions: [], requests: [], members: [] };

export default function BillingPage() {
  const [data, setData] = useState<MembershipData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [planName, setPlanName] = useState("Monthly");
  const [durationMonths, setDurationMonths] = useState("1");
  const [price, setPrice] = useState("");
  const [memberId, setMemberId] = useState("");
  const [assignmentPlanId, setAssignmentPlanId] = useState("");
  const [assignmentPayment, setAssignmentPayment] = useState("UNPAID");

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/membership");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load billing data.");
      setData(result);
      setAssignmentPlanId((current) => current || result.plans.find((plan: Plan) => plan.isActive)?.id || "");
      setMemberId((current) => current || result.members[0]?.id || "");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load billing data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    fetch("/api/membership")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load billing data.");
        return result;
      })
      .then((result) => {
        if (!mounted) return;
        setData(result);
        setAssignmentPlanId(result.plans.find((plan: Plan) => plan.isActive)?.id || "");
        setMemberId(result.members[0]?.id || "");
      })
      .catch((error) => {
        if (mounted) setMessage(error instanceof Error ? error.message : "Unable to load billing data.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const postAction = async (body: Record<string, unknown>) => {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/membership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to save changes.");
      setMessage("Billing details updated.");
      await refresh();
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save changes.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const savePlan = async (event: FormEvent) => {
    event.preventDefault();
    if (await postAction({ action: "savePlan", name: planName, durationMonths, price })) {
      setPrice("");
    }
  };

  const assignPlan = async (event: FormEvent) => {
    event.preventDefault();
    await postAction({ action: "assignSubscription", memberId, planId: assignmentPlanId, paymentStatus: assignmentPayment });
  };

  const markPaid = (subscriptionId: string) => postAction({ action: "markPaid", subscriptionId });
  const reviewRequest = (requestId: string, approve: boolean) => postAction({ action: "reviewRequest", requestId, approve });
  const togglePlan = (plan: Plan) => postAction({ action: "setPlanActive", planId: plan.id, isActive: !plan.isActive });

  const today = new Date();
  const reminderCutoff = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const reminders = data.subscriptions.filter((subscription) =>
    subscription.paymentStatus !== "PAID" || new Date(subscription.endsAt) <= reminderCutoff
  );
  const unpaidCount = data.subscriptions.filter((subscription) => subscription.paymentStatus !== "PAID").length;
  const endingCount = data.subscriptions.filter((subscription) => {
    const endsAt = new Date(subscription.endsAt);
    return endsAt > today && endsAt <= reminderCutoff;
  }).length;
  const formatDate = (value: string) => new Date(value).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
  const formatAmount = (value: string | number) => Number(value).toFixed(2);

  return (
    <div className="w-full max-w-7xl mx-auto flex-1 px-5 py-7 md:px-10 md:py-10 text-zinc-100">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-zinc-800 pb-6 mb-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">Membership operations</p>
          <h1 className="text-3xl font-semibold text-white">Plans & payments</h1>
          <p className="mt-2 text-sm text-zinc-400">Track fees, renewals, and member upgrade requests.</p>
        </div>
        <button onClick={refresh} disabled={loading} aria-label="Refresh billing data" className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </header>

      {message && <p role="status" className="mb-5 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-300">{message}</p>}

      <section aria-label="Billing reminders" className="mb-8 grid gap-3 md:grid-cols-3">
        <div className="border-l-2 border-amber-400 bg-amber-400/5 px-4 py-3">
          <div className="flex items-center gap-2 text-amber-300"><Bell className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wide">Fees to collect</span></div>
          <p className="mt-2 text-2xl font-semibold text-white">{unpaidCount}</p>
          <p className="text-xs text-zinc-500">Unpaid membership records</p>
        </div>
        <div className="border-l-2 border-sky-400 bg-sky-400/5 px-4 py-3">
          <div className="flex items-center gap-2 text-sky-300"><Clock3 className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wide">Renewals due soon</span></div>
          <p className="mt-2 text-2xl font-semibold text-white">{endingCount}</p>
          <p className="text-xs text-zinc-500">Ending within the next 7 days</p>
        </div>
        <div className="border-l-2 border-emerald-400 bg-emerald-400/5 px-4 py-3">
          <div className="flex items-center gap-2 text-emerald-300"><UserRound className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wide">Upgrade requests</span></div>
          <p className="mt-2 text-2xl font-semibold text-white">{data.requests.length}</p>
          <p className="text-xs text-zinc-500">Waiting for admin review</p>
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="space-y-8">
          <div className="border-t border-zinc-800 pt-5">
            <div className="mb-4 flex items-center gap-2"><PackagePlus className="h-4 w-4 text-emerald-400" /><h2 className="font-semibold">Package pricing</h2></div>
            <form onSubmit={savePlan} className="grid gap-3 sm:grid-cols-[1fr_130px_130px_auto]">
              <label className="text-xs text-zinc-500">Plan name
                <input value={planName} onChange={(event) => setPlanName(event.target.value)} required className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500" />
              </label>
              <label className="text-xs text-zinc-500">Duration
                <select value={durationMonths} onChange={(event) => { setDurationMonths(event.target.value); setPlanName(({ "1": "Monthly", "3": "3 Months", "6": "6 Months", "12": "Yearly" } as Record<string, string>)[event.target.value]); }} className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500">
                  <option value="1">Monthly</option><option value="3">3 months</option><option value="6">6 months</option><option value="12">Yearly</option>
                </select>
              </label>
              <label className="text-xs text-zinc-500">Fee
                <input type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} required className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500" />
              </label>
              <button disabled={saving} className="self-end rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50">Save</button>
            </form>
            <div className="mt-5 divide-y divide-zinc-800 border-y border-zinc-800">
              {data.plans.map((plan) => (
                <div key={plan.id} className="flex items-center justify-between gap-4 py-3">
                  <div><p className="text-sm font-medium text-zinc-100">{plan.name}</p><p className="mt-0.5 text-xs text-zinc-500">{plan.durationMonths} {plan.durationMonths === 1 ? "month" : "months"} · {formatAmount(plan.price)}</p></div>
                  <button onClick={() => togglePlan(plan)} disabled={saving} className={`text-xs font-semibold ${plan.isActive ? "text-emerald-400" : "text-zinc-500"}`}>{plan.isActive ? "Active" : "Archived"}</button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-5">
            <div className="mb-4 flex items-center gap-2"><CreditCard className="h-4 w-4 text-sky-400" /><h2 className="font-semibold">Assign a package</h2></div>
            <form onSubmit={assignPlan} className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-zinc-500">Member
                <select value={memberId} onChange={(event) => setMemberId(event.target.value)} required className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white">
                  {data.members.map((member) => <option key={member.id} value={member.id}>{member.name} · {member.phone}</option>)}
                </select>
              </label>
              <label className="text-xs text-zinc-500">Package
                <select value={assignmentPlanId} onChange={(event) => setAssignmentPlanId(event.target.value)} required className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white">
                  {data.plans.filter((plan) => plan.isActive).map((plan) => <option key={plan.id} value={plan.id}>{plan.name} · {formatAmount(plan.price)}</option>)}
                </select>
              </label>
              <label className="text-xs text-zinc-500">Payment
                <select value={assignmentPayment} onChange={(event) => setAssignmentPayment(event.target.value)} className="mt-1 block w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white"><option value="UNPAID">Unpaid</option><option value="PAID">Paid</option></select>
              </label>
              <button disabled={saving || data.members.length === 0 || !assignmentPlanId} className="self-end rounded-md bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-50">Add membership</button>
            </form>
          </div>
        </section>

        <section className="space-y-8">
          <div className="border-t border-zinc-800 pt-5">
            <div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" /><h2 className="font-semibold">Needs attention</h2></div><span className="text-xs text-zinc-500">{reminders.length} reminders</span></div>
            {reminders.length === 0 ? <p className="py-5 text-sm text-zinc-500">All memberships are paid and up to date.</p> : (
              <div className="divide-y divide-zinc-800 border-y border-zinc-800">
                {reminders.slice(0, 8).map((subscription) => {
                  const expired = new Date(subscription.endsAt) <= today;
                  return <div key={subscription.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div><p className="text-sm font-medium text-white">{subscription.member.name}</p><p className="text-xs text-zinc-500">{subscription.paymentStatus !== "PAID" ? "Fee unpaid" : expired ? "Expired" : "Renewal due"} · {subscription.plan.name} · {formatDate(subscription.endsAt)}</p></div>
                    {subscription.paymentStatus !== "PAID" && <button onClick={() => markPaid(subscription.id)} disabled={saving} className="inline-flex items-center gap-1 rounded-md border border-emerald-800 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-950/50"><Check className="h-3.5 w-3.5" /> Mark paid</button>}
                  </div>;
                })}
              </div>
            )}
          </div>

          <div className="border-t border-zinc-800 pt-5">
            <div className="mb-4 flex items-center gap-2"><UserRound className="h-4 w-4 text-emerald-400" /><h2 className="font-semibold">Member upgrade requests</h2></div>
            {data.requests.length === 0 ? <p className="py-5 text-sm text-zinc-500">No pending requests.</p> : <div className="divide-y divide-zinc-800 border-y border-zinc-800">
              {data.requests.map((upgradeRequest) => <div key={upgradeRequest.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div><p className="text-sm font-medium text-white">{upgradeRequest.member.name} <span className="font-normal text-zinc-500">· {upgradeRequest.member.phone}</span></p><p className="text-xs text-zinc-500">Requested {upgradeRequest.plan.name} · {formatAmount(upgradeRequest.plan.price)} · {formatDate(upgradeRequest.createdAt)}</p></div>
                <div className="flex gap-2"><button onClick={() => reviewRequest(upgradeRequest.id, false)} disabled={saving} className="rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white">Decline</button><button onClick={() => reviewRequest(upgradeRequest.id, true)} disabled={saving} className="rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">Approve</button></div>
              </div>)}
            </div>}
          </div>

          <div className="border-t border-zinc-800 pt-5">
            <h2 className="mb-4 font-semibold">Recent memberships</h2>
            {loading ? <p className="py-4 text-sm text-zinc-500">Loading membership records...</p> : <div className="overflow-x-auto border-y border-zinc-800"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs uppercase text-zinc-500"><tr><th className="py-3 pr-3 font-medium">Member</th><th className="py-3 pr-3 font-medium">Package</th><th className="py-3 pr-3 font-medium">Ends</th><th className="py-3 pr-3 font-medium">Payment</th></tr></thead><tbody className="divide-y divide-zinc-800">{data.subscriptions.slice(0, 10).map((subscription) => <tr key={subscription.id}><td className="py-3 pr-3"><span className="block text-zinc-200">{subscription.member.name}</span><span className="text-xs text-zinc-500">{subscription.member.phone}</span></td><td className="py-3 pr-3 text-zinc-300">{subscription.plan.name}</td><td className="py-3 pr-3 text-zinc-400">{formatDate(subscription.endsAt)}</td><td className="py-3 pr-3"><span className={subscription.paymentStatus === "PAID" ? "text-emerald-400" : "text-amber-300"}>{subscription.paymentStatus}</span></td></tr>)}</tbody></table></div>}
          </div>
        </section>
      </div>
    </div>
  );
}
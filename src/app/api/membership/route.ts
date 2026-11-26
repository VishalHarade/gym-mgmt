import { addMonths } from "date-fns";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const starterPlans = [
  { name: "Monthly", durationMonths: 1 },
  { name: "3 Months", durationMonths: 3 },
  { name: "6 Months", durationMonths: 6 },
  { name: "Yearly", durationMonths: 12 },
];

async function ensureStarterPlans() {
  if (await prisma.membershipPlan.count()) return;
  await prisma.membershipPlan.createMany({ data: starterPlans });
}

export async function GET() {
  try {
    await ensureStarterPlans();
    const [plans, subscriptions, requests, members] = await Promise.all([
      prisma.membershipPlan.findMany({ orderBy: { durationMonths: "asc" } }),
      prisma.subscription.findMany({
        include: {
          member: { select: { id: true, name: true, phone: true, email: true } },
          plan: true,
        },
        orderBy: { endsAt: "asc" },
      }),
      prisma.subscriptionRequest.findMany({
        where: { status: "PENDING" },
        include: {
          member: { select: { id: true, name: true, phone: true } },
          plan: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.member.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, name: true, phone: true },
        orderBy: { name: "asc" },
      }),
    ]);
    return NextResponse.json({ plans, subscriptions, requests, members });
  } catch (error) {
    console.error("Error loading membership data:", error);
    return NextResponse.json({ error: "Unable to load membership data." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body.action === "savePlan") {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const durationMonths = Number(body.durationMonths);
      const price = Number(body.price);
      if (!name || ![1, 3, 6, 12].includes(durationMonths) || !Number.isFinite(price) || price < 0) {
        return NextResponse.json({ error: "Enter a plan name, valid duration, and non-negative fee." }, { status: 400 });
      }
      const plan = await prisma.membershipPlan.upsert({
        where: { durationMonths },
        create: { name, durationMonths, price },
        update: { name, price },
      });
      return NextResponse.json(plan);
    }

    if (body.action === "setPlanActive") {
      const plan = await prisma.membershipPlan.update({
        where: { id: String(body.planId) },
        data: { isActive: Boolean(body.isActive) },
      });
      return NextResponse.json(plan);
    }

    if (body.action === "assignSubscription") {
      const plan = await prisma.membershipPlan.findUnique({ where: { id: String(body.planId) } });
      const member = await prisma.member.findUnique({ where: { id: String(body.memberId) } });
      if (!plan || !plan.isActive || !member) {
        return NextResponse.json({ error: "Choose an active plan and a valid member." }, { status: 400 });
      }
      const paymentStatus = body.paymentStatus === "PAID" ? "PAID" : "UNPAID";
      const latest = await prisma.subscription.findFirst({
        where: { memberId: member.id, endsAt: { gt: new Date() } },
        orderBy: { endsAt: "desc" },
      });
      const startsAt = latest?.endsAt ?? new Date();
      const subscription = await prisma.subscription.create({
        data: {
          memberId: member.id,
          planId: plan.id,
          startsAt,
          endsAt: addMonths(startsAt, plan.durationMonths),
          amount: plan.price,
          paymentStatus,
          paidAt: paymentStatus === "PAID" ? new Date() : null,
        },
      });
      return NextResponse.json(subscription, { status: 201 });
    }

    if (body.action === "markPaid") {
      const subscription = await prisma.subscription.update({
        where: { id: String(body.subscriptionId) },
        data: { paymentStatus: "PAID", paidAt: new Date() },
      });
      return NextResponse.json(subscription);
    }

    if (body.action === "reviewRequest") {
      const requestRecord = await prisma.subscriptionRequest.findUnique({
        where: { id: String(body.requestId) },
        include: { plan: true },
      });
      if (!requestRecord || requestRecord.status !== "PENDING") {
        return NextResponse.json({ error: "This upgrade request is no longer pending." }, { status: 404 });
      }

      if (body.approve === true) {
        const now = new Date();
        const latest = await prisma.subscription.findFirst({
          where: { memberId: requestRecord.memberId, endsAt: { gt: now } },
          orderBy: { endsAt: "desc" },
        });
        const startsAt = latest?.endsAt ?? now;
        await prisma.$transaction([
          prisma.subscription.create({
            data: {
              memberId: requestRecord.memberId,
              planId: requestRecord.planId,
              startsAt,
              endsAt: addMonths(startsAt, requestRecord.plan.durationMonths),
              amount: requestRecord.plan.price,
              paymentStatus: "UNPAID",
            },
          }),
          prisma.subscriptionRequest.update({
            where: { id: requestRecord.id },
            data: { status: "APPROVED" },
          }),
        ]);
      } else {
        await prisma.subscriptionRequest.update({
          where: { id: requestRecord.id },
          data: { status: "DECLINED" },
        });
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown membership action." }, { status: 400 });
  } catch (error) {
    console.error("Error updating membership:", error);
    return NextResponse.json({ error: "Unable to update membership." }, { status: 500 });
  }
}
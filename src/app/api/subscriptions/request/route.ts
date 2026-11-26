import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get("memberId");
  const phone = searchParams.get("phone");
  if (!memberId || !phone) {
    return NextResponse.json({ error: "Membership card and phone number are required." }, { status: 400 });
  }

  try {
    const member = await prisma.member.findFirst({ where: { id: memberId, phone } });
    if (!member) return NextResponse.json({ error: "Member details could not be verified." }, { status: 404 });
    const [plans, activeSubscription, pendingRequest] = await Promise.all([
      prisma.membershipPlan.findMany({ where: { isActive: true }, orderBy: { durationMonths: "asc" } }),
      prisma.subscription.findFirst({
        where: { memberId, endsAt: { gt: new Date() } },
        include: { plan: true },
        orderBy: { endsAt: "desc" },
      }),
      prisma.subscriptionRequest.findFirst({ where: { memberId, status: "PENDING" } }),
    ]);
    return NextResponse.json({ member: { id: member.id, name: member.name }, plans, activeSubscription, pendingRequest: Boolean(pendingRequest) });
  } catch (error) {
    console.error("Error loading member upgrade options:", error);
    return NextResponse.json({ error: "Unable to load upgrade options." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const memberId = typeof body.memberId === "string" ? body.memberId : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const planId = typeof body.planId === "string" ? body.planId : "";
    const member = await prisma.member.findFirst({ where: { id: memberId, phone } });
    const plan = await prisma.membershipPlan.findFirst({ where: { id: planId, isActive: true } });

    if (!member || !plan) {
      return NextResponse.json({ error: "Member or selected plan could not be verified." }, { status: 400 });
    }

    const pendingRequest = await prisma.subscriptionRequest.findFirst({
      where: { memberId, status: "PENDING" },
    });
    if (pendingRequest) {
      return NextResponse.json({ error: "You already have an upgrade request awaiting review." }, { status: 409 });
    }

    const upgradeRequest = await prisma.subscriptionRequest.create({
      data: { memberId, planId },
    });
    return NextResponse.json({ success: true, requestId: upgradeRequest.id }, { status: 201 });
  } catch (error) {
    console.error("Error submitting upgrade request:", error);
    return NextResponse.json({ error: "Unable to submit upgrade request." }, { status: 500 });
  }
}
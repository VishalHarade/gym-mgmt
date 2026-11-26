import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { scanData, identityConfirmed, requireIdentityConfirmation } = body;

    if (!scanData || typeof scanData !== "string") {
      return NextResponse.json(
        { error: "Scan data is required." },
        { status: 400 }
      );
    }

    const trimmedData = scanData.trim();
    let memberId: string | null = null;
    let phone: string | null = null;

    if (trimmedData.startsWith("gym_mgmt_member:")) {
      const parts = trimmedData.split(":");
      memberId = parts[1] || null;
      phone = parts[2] || null;
    } else if (
      trimmedData.length === 36 &&
      trimmedData.split("-").length === 5
    ) {
      // Looks like a UUIDv4
      memberId = trimmedData;
    } else {
      // Assume it might be just the phone number
      phone = trimmedData;
    }

    // Find the member
    let member = null;
    if (memberId && phone) {
      member = await prisma.member.findFirst({
        where: {
          id: memberId,
          phone: phone,
        },
      });
    } else if (memberId) {
      member = await prisma.member.findUnique({
        where: { id: memberId },
      });
    } else if (phone) {
      member = await prisma.member.findUnique({
        where: { phone: phone },
      });
    }

    if (!member) {
      return NextResponse.json(
        { error: "Member not found. Please verify the QR code." },
        { status: 404 }
      );
    }

    if (member.status !== "ACTIVE") {
      return NextResponse.json(
        { error: `Member status is '${member.status}'. Checking in is not allowed.` },
        { status: 400 }
      );
    }

    const now = new Date();
    const currentSubscription = await prisma.subscription.findFirst({
      where: { memberId: member.id, endsAt: { gt: now } },
      include: { plan: true },
      orderBy: { endsAt: "desc" },
    });
    if (!currentSubscription) {
      return NextResponse.json(
        { error: `Membership for ${member.name} has expired. Please renew before checking in.`, member: { id: member.id, name: member.name, phone: member.phone, gender: member.gender, photo: member.photo, faceVerificationConsent: member.faceVerificationConsent }, membership: null },
        { status: 402 }
      );
    }
    if (currentSubscription.paymentStatus !== "PAID") {
      return NextResponse.json(
        { error: `Payment is due for ${member.name}'s ${currentSubscription.plan.name} package. Please see the front desk.`, member: { id: member.id, name: member.name, phone: member.phone, gender: member.gender, photo: member.photo, faceVerificationConsent: member.faceVerificationConsent }, membership: { planName: currentSubscription.plan.name, endsAt: currentSubscription.endsAt, paymentStatus: currentSubscription.paymentStatus } },
        { status: 402 }
      );
    }

    if (requireIdentityConfirmation && identityConfirmed !== true) {
      return NextResponse.json({
        success: true,
        requiresIdentityConfirmation: true,
        member: { id: member.id, name: member.name, phone: member.phone, gender: member.gender, photo: member.photo, faceVerificationConsent: member.faceVerificationConsent },
        membership: { planName: currentSubscription.plan.name, endsAt: currentSubscription.endsAt, paymentStatus: currentSubscription.paymentStatus },
      });
    }

    // Get current local date in YYYY-MM-DD format
    const localDateString = now.toLocaleDateString("en-CA"); // Formats to YYYY-MM-DD

    // Debounce: if this member was scanned very recently, treat it as the same
    // scan and don't toggle again. This protects against rapid duplicate posts
    // (e.g. a QR code held in front of the camera for a second or two).
    const SCAN_DEBOUNCE_MS = 10000;
    const lastAttendance = await prisma.attendance.findFirst({
      where: { memberId: member.id },
      orderBy: { updatedAt: "desc" },
    });

    if (
      lastAttendance &&
      now.getTime() - new Date(lastAttendance.updatedAt).getTime() < SCAN_DEBOUNCE_MS
    ) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        action: lastAttendance.status === "IN" ? "CHECK_IN" : "CHECK_OUT",
        member: {
          id: member.id,
          name: member.name,
          phone: member.phone,
          gender: member.gender,
          photo: member.photo,
        },
        membership: { planName: currentSubscription.plan.name, endsAt: currentSubscription.endsAt, paymentStatus: currentSubscription.paymentStatus },
        attendance: lastAttendance,
        message: `${member.name} was just scanned — please wait a moment before scanning again.`,
      });
    }

    // Check if there is an active check-in (where checkOutTime is null)
    const activeAttendance = await prisma.attendance.findFirst({
      where: {
        memberId: member.id,
        checkOutTime: null,
      },
    });

    if (activeAttendance) {
      // Perform Check-Out
      const updatedAttendance = await prisma.attendance.update({
        where: { id: activeAttendance.id },
        data: {
          checkOutTime: now,
          status: "OUT",
        },
      });

      return NextResponse.json({
        success: true,
        action: "CHECK_OUT",
        member: {
          id: member.id,
          name: member.name,
          phone: member.phone,
          gender: member.gender,
          photo: member.photo,
        },
        membership: { planName: currentSubscription.plan.name, endsAt: currentSubscription.endsAt, paymentStatus: currentSubscription.paymentStatus },
        attendance: updatedAttendance,
        message: `${member.name} has checked out successfully.`,
      });
    } else {
      // Perform Check-In
      const newAttendance = await prisma.attendance.create({
        data: {
          memberId: member.id,
          checkInTime: now,
          checkOutTime: null,
          status: "IN",
          date: localDateString,
        },
      });

      return NextResponse.json({
        success: true,
        action: "CHECK_IN",
        member: {
          id: member.id,
          name: member.name,
          phone: member.phone,
          gender: member.gender,
          photo: member.photo,
        },
        membership: { planName: currentSubscription.plan.name, endsAt: currentSubscription.endsAt, paymentStatus: currentSubscription.paymentStatus },
        attendance: newAttendance,
        message: `${member.name} has checked in successfully.`,
      });
    }
  } catch (error) {
    console.error("Error processing QR scan:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

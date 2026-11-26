import { NextResponse } from "next/server";
import { addMonths } from "date-fns";
import { prisma } from "@/lib/db";

// GET /api/members - List all members
export async function GET() {
  try {
    const members = await prisma.member.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    return NextResponse.json(members);
  } catch (error) {
    console.error("Error fetching members:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST /api/members - Register a new member
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, gender, email, address, age, photo, planId, paymentStatus, faceVerificationConsent } = body;

    // Validation
    if (!name || !phone || !gender) {
      return NextResponse.json(
        { error: "Name, phone number, and gender are required fields." },
        { status: 400 }
      );
    }

    const normalizedGender = gender.toUpperCase();
    if (!["MALE", "FEMALE", "OTHER"].includes(normalizedGender)) {
      return NextResponse.json(
        { error: "Gender must be MALE, FEMALE, or OTHER." },
        { status: 400 }
      );
    }

    // Validate optional age
    let parsedAge: number | null = null;
    if (age !== undefined && age !== null && age !== "") {
      parsedAge = typeof age === "number" ? age : parseInt(age, 10);
      if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
        return NextResponse.json(
          { error: "Age must be a valid number between 1 and 120." },
          { status: 400 }
        );
      }
    }

    // Validate optional photo (expects a base64 image data URL)
    if (photo && (typeof photo !== "string" || !photo.startsWith("data:image/"))) {
      return NextResponse.json(
        { error: "Photo must be a valid image data URL." },
        { status: 400 }
      );
    }
    if (faceVerificationConsent === true && !photo) {
      return NextResponse.json({ error: "A member photo is required for face verification." }, { status: 400 });
    }

    const plan = await prisma.membershipPlan.findFirst({
      where: { id: String(planId || ""), isActive: true },
    });
    if (!plan) {
      return NextResponse.json({ error: "Choose an active membership package." }, { status: 400 });
    }

    // Check if phone already exists
    const existingMember = await prisma.member.findUnique({
      where: { phone },
    });

    if (existingMember) {
      return NextResponse.json(
        { error: "A member with this phone number is already registered." },
        { status: 400 }
      );
    }

    // Create the member
    const now = new Date();
    const paid = paymentStatus === "PAID";
    const member = await prisma.$transaction(async (transaction) => {
      const createdMember = await transaction.member.create({
        data: {
          name,
          phone,
          gender: normalizedGender,
          email: email || null,
          address: address || null,
          age: parsedAge,
          photo: photo || null,
          faceVerificationConsent: faceVerificationConsent === true,
        },
      });
      await transaction.subscription.create({
        data: {
          memberId: createdMember.id,
          planId: plan.id,
          startsAt: now,
          endsAt: addMonths(now, plan.durationMonths),
          amount: plan.price,
          paymentStatus: paid ? "PAID" : "UNPAID",
          paidAt: paid ? now : null,
        },
      });
      return createdMember;
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    console.error("Error creating member:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

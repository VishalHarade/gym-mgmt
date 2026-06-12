import { NextResponse } from "next/server";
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
    const { name, phone, gender, email } = body;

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
    const member = await prisma.member.create({
      data: {
        name,
        phone,
        gender: normalizedGender,
        email: email || null,
      },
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

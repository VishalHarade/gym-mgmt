import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/members/[id] - Fetch a single member (full record incl. photo)
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const member = await prisma.member.findUnique({ where: { id } });

    if (!member) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    return NextResponse.json(member);
  } catch (error) {
    console.error("Error fetching member:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PATCH /api/members/[id] - Update a member (edit details / activate / deactivate)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, phone, gender, email, address, age, photo, status, faceVerificationConsent } = body;

    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (name !== undefined) {
      if (!name) {
        return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
      }
      data.name = name;
    }

    if (phone !== undefined) {
      if (!phone) {
        return NextResponse.json({ error: "Phone cannot be empty." }, { status: 400 });
      }
      // Ensure the phone isn't taken by a different member
      const clash = await prisma.member.findUnique({ where: { phone } });
      if (clash && clash.id !== id) {
        return NextResponse.json(
          { error: "Another member is already registered with this phone number." },
          { status: 400 }
        );
      }
      data.phone = phone;
    }

    if (gender !== undefined) {
      const normalizedGender = String(gender).toUpperCase();
      if (!["MALE", "FEMALE", "OTHER"].includes(normalizedGender)) {
        return NextResponse.json(
          { error: "Gender must be MALE, FEMALE, or OTHER." },
          { status: 400 }
        );
      }
      data.gender = normalizedGender;
    }

    if (email !== undefined) {
      data.email = email || null;
    }

    if (address !== undefined) {
      data.address = address || null;
    }

    if (age !== undefined) {
      if (age === null || age === "") {
        data.age = null;
      } else {
        const parsedAge = typeof age === "number" ? age : parseInt(age, 10);
        if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
          return NextResponse.json(
            { error: "Age must be a valid number between 1 and 120." },
            { status: 400 }
          );
        }
        data.age = parsedAge;
      }
    }

    if (photo !== undefined) {
      if (photo && (typeof photo !== "string" || !photo.startsWith("data:image/"))) {
        return NextResponse.json(
          { error: "Photo must be a valid image data URL." },
          { status: 400 }
        );
      }
      data.photo = photo || null;
    }

    if (faceVerificationConsent !== undefined) {
      if (typeof faceVerificationConsent !== "boolean") {
        return NextResponse.json({ error: "Face verification consent must be true or false." }, { status: 400 });
      }
      const effectivePhoto = photo === undefined ? existing.photo : photo;
      if (faceVerificationConsent && !effectivePhoto) {
        return NextResponse.json({ error: "A member photo is required for face verification." }, { status: 400 });
      }
      data.faceVerificationConsent = faceVerificationConsent;
    }

    if (status !== undefined) {
      const normalizedStatus = String(status).toUpperCase();
      if (!["ACTIVE", "INACTIVE"].includes(normalizedStatus)) {
        return NextResponse.json(
          { error: "Status must be ACTIVE or INACTIVE." },
          { status: 400 }
        );
      }
      data.status = normalizedStatus;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No fields provided to update." }, { status: 400 });
    }

    const updated = await prisma.member.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating member:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

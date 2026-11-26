import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const members = await prisma.member.findMany({
      where: {
        status: "ACTIVE",
        faceVerificationConsent: true,
        photo: { not: null },
      },
      select: { id: true, name: true, photo: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(
      { members },
      { headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Unable to load consented face profiles:", error);
    return NextResponse.json({ error: "Face check-in is temporarily unavailable." }, { status: 500 });
  }
}
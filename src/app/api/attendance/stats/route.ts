import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // Get all attendances that are currently checked in (checkOutTime is null)
    const activeAttendances = await prisma.attendance.findMany({
      where: {
        checkOutTime: null,
      },
      include: {
        member: true,
      },
    });

    const totalInside = activeAttendances.length;
    const maleInside = activeAttendances.filter(
      (a) => a.member.gender === "MALE"
    ).length;
    const femaleInside = activeAttendances.filter(
      (a) => a.member.gender === "FEMALE"
    ).length;
    const otherInside = activeAttendances.filter(
      (a) => a.member.gender === "OTHER"
    ).length;

    // Get the recent attendance logs (latest 20 records)
    const recentLogs = await prisma.attendance.findMany({
      take: 20,
      orderBy: {
        updatedAt: "desc",
      },
      include: {
        member: true,
      },
    });

    return NextResponse.json({
      stats: {
        totalInside,
        maleInside,
        femaleInside,
        otherInside,
      },
      recentLogs: recentLogs.map((log) => ({
        id: log.id,
        memberId: log.memberId,
        memberName: log.member.name,
        memberPhone: log.member.phone,
        memberGender: log.member.gender,
        memberPhoto: log.member.photo,
        checkInTime: log.checkInTime,
        checkOutTime: log.checkOutTime,
        status: log.status,
        updatedAt: log.updatedAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching attendance stats:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

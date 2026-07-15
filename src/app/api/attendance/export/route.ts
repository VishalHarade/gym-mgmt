import { prisma } from "@/lib/db";
import type { NextRequest } from "next/server";

// Escape a value for safe inclusion in a CSV cell.
function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateTime(d: Date | null): string {
  if (!d) return "";
  // Local, human-readable timestamp
  return new Date(d).toLocaleString("en-CA", { hour12: false });
}

function durationMinutes(checkIn: Date, checkOut: Date | null): string {
  if (!checkOut) return "";
  const mins = Math.max(0, Math.round((checkOut.getTime() - checkIn.getTime()) / 60000));
  return String(mins);
}

// GET /api/attendance/export?from=YYYY-MM-DD&to=YYYY-MM-DD&status=IN|OUT
// Returns a CSV attachment of attendance records (admin only, via middleware).
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (from || to) {
      // `date` is stored as a YYYY-MM-DD string, which sorts/filters lexicographically.
      const dateFilter: Record<string, string> = {};
      if (from) dateFilter.gte = from;
      if (to) dateFilter.lte = to;
      where.date = dateFilter;
    }
    if (status && ["IN", "OUT"].includes(status.toUpperCase())) {
      where.status = status.toUpperCase();
    }

    const records = await prisma.attendance.findMany({
      where,
      orderBy: { checkInTime: "desc" },
      include: { member: true },
    });

    const header = [
      "Member Name",
      "Phone",
      "Gender",
      "Date",
      "Check-In Time",
      "Check-Out Time",
      "Status",
      "Duration (min)",
    ];

    const rows = records.map((r) =>
      [
        r.member.name,
        r.member.phone,
        r.member.gender,
        r.date,
        formatDateTime(r.checkInTime),
        formatDateTime(r.checkOutTime),
        r.status,
        durationMinutes(r.checkInTime, r.checkOutTime),
      ]
        .map(csvCell)
        .join(",")
    );

    // Prepend a UTF-8 BOM so Excel opens accented characters correctly.
    const csv = "﻿" + [header.map(csvCell).join(","), ...rows].join("\r\n");

    const today = new Date().toLocaleDateString("en-CA");
    const filename = `attendance-${today}.csv`;

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error exporting attendance:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

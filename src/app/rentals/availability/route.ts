import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    // Q2: Require login
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const assetId = searchParams.get("assetId");
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (!assetId || !start || !end) {
      return NextResponse.json(
        { error: "Missing assetId, start, or end" },
        { status: 400 }
      );
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json({ error: "Invalid dates" }, { status: 400 });
    }

    if (startDate > endDate) {
      return NextResponse.json(
        { error: "Start date must be before end date" },
        { status: 400 }
      );
    }

    // Overlap logic: (existing.start <= new.end) AND (existing.end >= new.start)
    const overlapFilter = {
      assetId,
      AND: [
        { startDate: { lte: endDate } },
        { endDate: { gte: startDate } },
      ],
    };

    const approvedConflicts = await prisma.rental.count({
      where: { ...overlapFilter, status: "APPROVED" },
    });

    const pendingConflicts = await prisma.rental.count({
      where: { ...overlapFilter, status: "PENDING" },
    });

    let status: "available" | "pending" | "booked" = "available";
    let message = "";

    if (approvedConflicts > 0) {
      status = "booked";
      message =
        "These dates are already booked by another user. You can still request in case the item is returned early.";
    } else if (pendingConflicts > 0) {
      status = "pending";
      message = `${pendingConflicts} other ${
        pendingConflicts === 1 ? "person has" : "people have"
      } requested these dates. The owner will review all requests.`;
    }

    return NextResponse.json({
      status,
      message,
      pendingCount: pendingConflicts,
      bookedCount: approvedConflicts,
    });
  } catch (err) {
    console.error("Availability check failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDemoUser } from "@/lib/demo";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id as string;

    // DEMO ISOLATION: Lister cannot rent
    if (session.user.email === "demo-lister@demo.local") {
      return NextResponse.json(
        { error: "Demo Lister cannot make rental requests" },
        { status: 403 }
      );
    }

    let body: { assetId?: string; startDate?: string; endDate?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { assetId, startDate, endDate } = body;
    if (!assetId || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Missing assetId, startDate, or endDate" },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return NextResponse.json({ error: "Invalid dates" }, { status: 400 });
    }
    if (start > end) {
      return NextResponse.json(
        { error: "Start date must be before end date" },
        { status: 400 }
      );
    }
    if (start < new Date(new Date().toDateString())) {
      return NextResponse.json(
        { error: "Start date cannot be in the past" },
        { status: 400 }
      );
    }

    const asset = await prisma.asset.findUnique({
      where: { id: assetId },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });

    if (!asset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }
    if (asset.ownerId === userId) {
      return NextResponse.json(
        { error: "You cannot rent your own asset" },
        { status: 400 }
      );
    }

    // DEMO ISOLATION: Renter can only rent from Lister
    if (session.user.email === "demo-renter@demo.local") {
      if (asset.owner.email !== "demo-lister@demo.local") {
        return NextResponse.json(
          { error: "Demo Renter can only request Demo Lister's assets" },
          { status: 403 }
        );
      }
    }

    // --- OVERLAP CHECKS ---
    const approvedConflict = await prisma.rental.count({
      where: {
        assetId,
        status: "APPROVED",
        AND: [{ startDate: { lte: end } }, { endDate: { gte: start } }],
      },
    });

    if (approvedConflict > 0) {
      return NextResponse.json(
        { error: "These dates are already booked. Please pick different dates." },
        { status: 409 }
      );
    }

    const ownActiveConflict = await prisma.rental.count({
      where: {
        assetId,
        borrowerId: userId,
        status: { in: ["PENDING", "APPROVED"] },
        AND: [{ startDate: { lte: end } }, { endDate: { gte: start } }],
      },
    });

    if (ownActiveConflict > 0) {
      return NextResponse.json(
        { error: "You already have an active request for these dates." },
        { status: 409 }
      );
    }

    // --- CREATE RENTAL ---
    const rental = await prisma.rental.create({
      data: {
        assetId,
        borrowerId: userId,
        startDate: start,
        endDate: end,
        status: "PENDING",
      },
    });

    const borrower = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });

    await prisma.notification.create({
      data: {
        userId: asset.ownerId,
        message: `New rental request for "${asset.name}" from ${borrower?.name ?? "a user"}`,
        link: "/dashboard/requests",
      },
    });

    return NextResponse.json({ rental }, { status: 201 });
  } catch (err) {
    console.error("Rental creation failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
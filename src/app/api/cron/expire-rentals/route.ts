import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    // Security: verify the request comes from Vercel Cron (or a secret header)
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const today = new Date(new Date().toDateString());

    // Find all PENDING rentals whose start date has passed
    const expiredRentals = await prisma.rental.findMany({
      where: {
        status: "PENDING",
        startDate: { lt: today },
      },
      include: {
        asset: { select: { name: true } },
      },
    });

    if (expiredRentals.length === 0) {
      return NextResponse.json({
        cancelled: 0,
        message: "No expired pending rentals",
      });
    }

    // Update all expired pending rentals to CANCELLED
    const ids = expiredRentals.map((r) => r.id);
    await prisma.rental.updateMany({
      where: { id: { in: ids } },
      data: {
        status: "CANCELLED",
        cancelledBy: "SYSTEM",
        cancellationReason: "Auto-cancelled: dates expired",
      },
    });

    // Notify each affected borrower
    await prisma.notification.createMany({
      data: expiredRentals.map((r) => ({
        userId: r.borrowerId,
        message: `Your pending request for "${r.asset.name}" expired because the start date passed. Feel free to request again.`,
        link: "/my-rentals",
      })),
    });

    return NextResponse.json({
      cancelled: expiredRentals.length,
      message: `Cancelled ${expiredRentals.length} expired pending rental(s)`,
    });
  } catch (err) {
    console.error("Cron expiry failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
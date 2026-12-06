import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = (session.user as any).id as string;

    const { id } = await params;

    // 1. Fetch rental with asset
    const rental = await prisma.rental.findUnique({
      where: { id },
      include: {
        asset: { select: { ownerId: true, name: true } },
        borrower: { select: { id: true, name: true } },
      },
    });

    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    // 2. Only asset owner can approve
    if (rental.asset.ownerId !== userId) {
      return NextResponse.json(
        { error: "Only the asset owner can approve" },
        { status: 403 }
      );
    }

    // 3. Only PENDING can be approved
    if (rental.status !== "PENDING") {
      return NextResponse.json(
        {
          error: `Cannot approve a rental that is ${rental.status.toLowerCase()}`,
        },
        { status: 400 }
      );
    }

    // 4. Atomic approve with conflict re-check
    try {
      await prisma.$transaction(
        async (tx) => {
          // Re-check conflicts INSIDE the transaction
          const conflicts = await tx.rental.count({
            where: {
              assetId: rental.assetId,
              id: { not: rental.id },
              status: "APPROVED",
              AND: [
                { startDate: { lte: rental.endDate } },
                { endDate: { gte: rental.startDate } },
              ],
            },
          });

          if (conflicts > 0) {
            throw new Error("CONFLICT");
          }

          await tx.rental.update({
            where: { id },
            data: { status: "APPROVED" },
          });
        },
        { isolationLevel: "Serializable" }
      );
    } catch (err: any) {
      if (err.message === "CONFLICT" || err.code === "P2034") {
        return NextResponse.json(
          {
            error:
              "These dates are already booked by another approved rental.",
          },
          { status: 409 }
        );
      }
      throw err;
    }

    // 5. Notify borrower (outside transaction — non-critical)
    await prisma.notification.create({
      data: {
        userId: rental.borrowerId,
        message: `Your rental request for "${rental.asset.name}" was approved by ${session.user.name ?? "the owner"}. You can now see their contact details.`,
        link: "/my-rentals",
      },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Approve failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
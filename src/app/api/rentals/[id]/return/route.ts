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

    const rental = await prisma.rental.findUnique({
      where: { id },
      include: {
        asset: { select: { ownerId: true, name: true } },
      },
    });

    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    if (rental.asset.ownerId !== userId) {
      return NextResponse.json(
        { error: "Only the asset owner can mark as returned" },
        { status: 403 }
      );
    }

    if (rental.status !== "APPROVED") {
      return NextResponse.json(
        {
          error: `Cannot mark as returned a rental that is ${rental.status.toLowerCase()}`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.rental.update({
      where: { id },
      data: { status: "RETURNED" },
    });

    await prisma.notification.create({
      data: {
        userId: rental.borrowerId,
        message: `The rental for "${rental.asset.name}" was marked as returned. Thanks for using Rental Board!`,
        link: "/my-rentals",
      },
    });

    return NextResponse.json({ rental: updated });
  } catch (err) {
    console.error("Return failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
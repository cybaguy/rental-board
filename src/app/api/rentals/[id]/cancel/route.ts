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
    });
    if (!rental) {
      return NextResponse.json({ error: "Rental not found" }, { status: 404 });
    }

    if (rental.borrowerId !== userId) {
      return NextResponse.json(
        { error: "You can only cancel your own requests" },
        { status: 403 }
      );
    }

    if (rental.status !== "PENDING") {
      return NextResponse.json(
        { error: `Cannot cancel a rental that is ${rental.status.toLowerCase()}` },
        { status: 400 }
      );
    }

    const updated = await prisma.rental.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    return NextResponse.json({ rental: updated });
  } catch (err) {
    console.error("Cancel failed:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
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
    const asset = await prisma.asset.findUnique({ where: { id } });

    if (!asset) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (asset.ownerId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Toggle the active status
    const updated = await prisma.asset.update({
      where: { id },
      data: { isActive: !asset.isActive },
    });

    return NextResponse.json({ success: true, isActive: updated.isActive });
  } catch (err) {
    console.error("Asset toggle failed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
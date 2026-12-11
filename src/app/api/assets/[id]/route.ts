import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { del } from "@vercel/blob";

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

export async function DELETE(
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

    // Delete blobs from Vercel (best-effort)
    for (const url of asset.imageUrls) {
      try {
        await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
      } catch (err) {
        console.error("Failed to delete blob:", url, err);
      }
    }

    await prisma.rental.deleteMany({ where: { assetId: id } });
    await prisma.asset.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Asset delete failed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
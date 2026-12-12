import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDemoUser } from "@/lib/demo";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isDemoUser(session.user.email)) {
      return NextResponse.json({ error: "Not a demo user" }, { status: 403 });
    }

    const lister = await prisma.user.findUnique({ where: { email: "demo-lister@demo.local" } });
    const renter = await prisma.user.findUnique({ where: { email: "demo-renter@demo.local" } });

    if (!lister || !renter) {
      return NextResponse.json({ error: "Demo accounts not found. Run seed-demo.ts first." }, { status: 500 });
    }

    // Wipe
    await prisma.rental.deleteMany({
      where: { OR: [{ borrowerId: renter.id }, { asset: { ownerId: lister.id } }] },
    });
    await prisma.asset.deleteMany({ where: { ownerId: lister.id } });

    // Re-seed
    const assets = [
      { name: "Demo Power Drill", category: "Tools", description: "18V cordless drill.", dailyRate: 5000, imageUrl: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop" },
      { name: "Demo Camping Tent", category: "Camping", description: "4-person tent.", dailyRate: 3500, imageUrl: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&auto=format&fit=crop" },
      { name: "Demo Camera", category: "Photography", description: "Sony A7 III.", dailyRate: 15000, imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop" },
    ];

    const createdAssets = [];
    for (const a of assets) {
      const asset = await prisma.asset.create({
        data: { 
          name: a.name,
          category: a.category,
          description: a.description,
          dailyRate: a.dailyRate,
          imageUrls: [a.imageUrl], // Note: plural array
          ownerId: lister.id, 
          neighborhood: "Lekki, Lagos",
        },
      });
      createdAssets.push(asset);
    }

    const now = new Date();
    const day = 24 * 60 * 60 * 1000;

    await prisma.rental.create({
      data: { assetId: createdAssets[0].id, borrowerId: renter.id, startDate: new Date(now.getTime() + 5 * day), endDate: new Date(now.getTime() + 7 * day), status: "PENDING" },
    });
    await prisma.rental.create({
      data: { assetId: createdAssets[1].id, borrowerId: renter.id, startDate: new Date(now.getTime() - 1 * day), endDate: new Date(now.getTime() + 2 * day), status: "APPROVED" },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Demo reset failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
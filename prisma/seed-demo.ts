import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const DEMO_EMAIL_DOMAIN = "@demo.local";
const DEMO_PASSWORD = "demo123";

// The 3 assets the demo lister will own
const DEMO_ASSETS = [
  { name: "Demo Power Drill", category: "Tools", description: "18V cordless drill with 2 batteries. Perfect for demo testing.", dailyRate: 5000, imageUrl: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop" },
  { name: "Demo Camping Tent", category: "Camping", description: "4-person waterproof tent. Great for weekend trips.", dailyRate: 3500, imageUrl: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&auto=format&fit=crop" },
  { name: "Demo Camera", category: "Photography", description: "Sony A7 III with 50mm lens. Perfect for events.", dailyRate: 15000, imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop" },
];

async function main() {
  console.log("🌱 Setting up demo accounts...");
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Create the Lister
  const lister = await prisma.user.upsert({
    where: { email: `demo-lister${DEMO_EMAIL_DOMAIN}` },
    update: {},
    create: {
      name: "Demo Lister",
      email: `demo-lister${DEMO_EMAIL_DOMAIN}`,
      passwordHash,
      neighborhood: "Lekki, Lagos",
      phoneNumber: "+2348000000001",
    },
  });

  // 2. Create the Renter
  const renter = await prisma.user.upsert({
    where: { email: `demo-renter${DEMO_EMAIL_DOMAIN}` },
    update: {},
    create: {
      name: "Demo Renter",
      email: `demo-renter${DEMO_EMAIL_DOMAIN}`,
      passwordHash,
      neighborhood: "Lekki, Lagos",
      phoneNumber: "+2348000000002",
    },
  });

  // 3. Clear any existing demo assets/rentals to start fresh
  await prisma.rental.deleteMany({
    where: { OR: [{ borrowerId: renter.id }, { asset: { ownerId: lister.id } }] },
  });
  await prisma.asset.deleteMany({ where: { ownerId: lister.id } });

  // 4. Create the assets
  const createdAssets = [];
  for (const a of DEMO_ASSETS) {
    const asset = await prisma.asset.create({
      data: {
        ownerId: lister.id,
        name: a.name,
        category: a.category,
        description: a.description,
        dailyRate: a.dailyRate,
        imageUrls: [a.imageUrl],
        neighborhood: lister.neighborhood,
      },
    });
    createdAssets.push(asset);
  }

  // 5. Create the initial rentals (so the inbox isn't empty)
  const now = new Date();
  const day = 24 * 60 * 60 * 1000;

  // A PENDING request (Renter wants Lister's Drill)
  await prisma.rental.create({
    data: {
      assetId: createdAssets[0].id,
      borrowerId: renter.id,
      startDate: new Date(now.getTime() + 5 * day),
      endDate: new Date(now.getTime() + 7 * day),
      status: "PENDING",
    },
  });

  // An APPROVED rental (Renter has the Tent right now)
  await prisma.rental.create({
    data: {
      assetId: createdAssets[1].id,
      borrowerId: renter.id,
      startDate: new Date(now.getTime() - 1 * day),
      endDate: new Date(now.getTime() + 2 * day),
      status: "APPROVED",
    },
  });

  console.log("✅ Demo accounts, assets, and rentals created.");
  console.log(`   Lister: demo-lister${DEMO_EMAIL_DOMAIN} / ${DEMO_PASSWORD}`);
  console.log(`   Renter: demo-renter${DEMO_EMAIL_DOMAIN} / ${DEMO_PASSWORD}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
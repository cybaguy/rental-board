import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding rental history...");

  // 1. Clear ONLY rentals (keeps users and assets intact)
  await prisma.rental.deleteMany({});
  console.log("🗑️  Cleared existing rentals.");

  // 2. Fetch existing users and assets
  const users = await prisma.user.findMany();
  const assets = await prisma.asset.findMany();

  if (users.length === 0 || assets.length === 0) {
    console.log("❌ No users or assets found. Please run the main seed first.");
    return;
  }

  // Group users by tier (using emails to ensure we hit the right ones)
  const chinedu = users.find(u => u.email === "chinedu@test.com");
  const amara = users.find(u => u.email === "amara@test.com");
  const tunde = users.find(u => u.email === "tunde@test.com");
  const oliver = users.find(u => u.email === "oliver@test.com");
  const sophie = users.find(u => u.email === "sophie@test.com");
  const michael = users.find(u => u.email === "michael@test.com");
  const sarah = users.find(u => u.email === "sarah@test.com");
  const wanjiru = users.find(u => u.email === "wanjiru@test.com");

  const excellentUsers = [chinedu, oliver, michael].filter(Boolean) as any[];
  const averageUsers = [amara, sophie, wanjiru].filter(Boolean) as any[];
  const poorUsers = [tunde, sarah].filter(Boolean) as any[];

  // Helper to create a rental
  async function createRental(
    asset: any,
    borrower: any,
    daysAgo: number,
    durationDays: number,
    status: "RETURNED" | "CANCELLED" | "DECLINED" | "APPROVED" | "PENDING"
  ) {
    const startDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const endDate = new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
    
    await prisma.rental.create({
      data: {
        assetId: asset.id,
        borrowerId: borrower.id,
        startDate,
        endDate,
        status,
        createdAt: new Date(startDate.getTime() - 24 * 60 * 60 * 1000),
      },
    });
  }

  // --- TIER 1: EXCELLENT (5 returned, 0 cancelled) ---
  for (const user of excellentUsers) {
    for (let i = 0; i < 5; i++) {
      const asset = assets[Math.floor(Math.random() * assets.length)];
      if (asset.ownerId === user.id) continue;
      await createRental(asset, user, 30 + i * 5, 3, "RETURNED");
    }
  }

  // --- TIER 2: AVERAGE (2 returned, 1 cancelled) ---
  for (const user of averageUsers) {
    for (let i = 0; i < 2; i++) {
      const asset = assets[Math.floor(Math.random() * assets.length)];
      if (asset.ownerId === user.id) continue;
      await createRental(asset, user, 20 + i * 5, 2, "RETURNED");
    }
    const cancelAsset = assets[Math.floor(Math.random() * assets.length)];
    if (cancelAsset.ownerId !== user.id) {
      await createRental(cancelAsset, user, 15, 2, "CANCELLED");
    }
  }

  // --- TIER 3: POOR (1 returned, 2 cancelled, 1 declined) ---
  for (const user of poorUsers) {
    const compAsset = assets[Math.floor(Math.random() * assets.length)];
    if (compAsset.ownerId !== user.id) {
      await createRental(compAsset, user, 25, 2, "RETURNED");
    }
    for (let i = 0; i < 2; i++) {
      const cancelAsset = assets[Math.floor(Math.random() * assets.length)];
      if (cancelAsset.ownerId !== user.id) {
        await createRental(cancelAsset, user, 10 + i * 5, 2, "CANCELLED");
      }
    }
    const declineAsset = assets[Math.floor(Math.random() * assets.length)];
    if (declineAsset.ownerId !== user.id) {
      await createRental(declineAsset, user, 20, 3, "DECLINED");
    }
  }

  // --- ACTIVE RENTALS (Approved & Pending) for the inbox ---
  // Give some users incoming requests so their dashboards aren't empty
  for (const user of [...excellentUsers, ...averageUsers]) {
    const userAssets = assets.filter(a => a.ownerId === user.id);
    if (userAssets.length > 0) {
      const otherBorrower = users.find(u => u.id !== user.id)!;
      await createRental(userAssets[0], otherBorrower, -5, 3, "APPROVED");
      
      if (userAssets.length > 1) {
        const anotherBorrower = users.find(u => u.id !== user.id && u.id !== otherBorrower.id)!;
        await createRental(userAssets[1], anotherBorrower, -1, 2, "PENDING");
      }
    }
  }

  console.log("✅ Created varied rental history successfully.");
  console.log("🎉 Rental seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Adding rental history for trust scores...");

  // Fetch all users and assets
  const users = await prisma.user.findMany();
  const assets = await prisma.asset.findMany();

  if (users.length < 2 || assets.length < 1) {
    console.log("Not enough users or assets to create rentals.");
    return;
  }

  console.log(`Found ${users.length} users and ${assets.length} assets.`);

  let count = 0;

  // Create a mix of rentals for each user (as borrower)
  // We'll create 5-8 rentals per user to get past the 5-rental threshold
  for (const user of users) {
    const numRentals = Math.floor(Math.random() * 4) + 5; // 5-8 rentals
    
    for (let i = 0; i < numRentals; i++) {
      // Pick a random asset (not owned by this user)
      const availableAssets = assets.filter(a => a.ownerId !== user.id);
      if (availableAssets.length === 0) continue;

      const asset = availableAssets[Math.floor(Math.random() * availableAssets.length)];
      
      // Random past date (between 30 and 90 days ago)
      const daysAgo = Math.floor(Math.random() * 60) + 30;
      const startDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const endDate = new Date(startDate.getTime() + 2 * 24 * 60 * 60 * 1000); // 2-day rental

      // 85% chance the rental completed successfully, 15% chance it was cancelled
      const status = Math.random() > 0.15 ? "RETURNED" : "CANCELLED";

      await prisma.rental.create({
        data: {
          assetId: asset.id,
          borrowerId: user.id,
          startDate,
          endDate,
          status,
          createdAt: startDate,
        },
      });
      count++;
    }
    console.log(`   ✅ Created ${numRentals} rentals for ${user.name}`);
  }

  console.log(`\n🎉 Successfully added ${count} historical rentals.`);
  console.log("Users should now show trust scores in the browse page.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
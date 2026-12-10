import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// The exact mapping from your seed.ts
const imageMap: Record<string, string> = {
  "Bosch Hammer Drill": "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop",
  "4-Person Camping Tent": "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&auto=format&fit=crop",
  "Sony A7 III Camera": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop",
  "Bluetooth Speaker": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop",
  
  "Mountain Bike": "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&auto=format&fit=crop",
  "Portable Projector": "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop",
  "BBQ Grill": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop",
  "Kayak": "https://images.unsplash.com/photo-1588472235276-7638965471e2?w=800&auto=format&fit=crop&q=60",
  
  "Electric Sander": "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&auto=format&fit=crop",
  "8-Person Tent": "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=600&auto=format&fit=crop",
  "Canon DSLR": "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&auto=format&fit=crop",
  "DJ Speaker System": "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop",
  
  "Impact Driver": "https://plus.unsplash.com/premium_photo-1664299393728-f266be1ea835?w=500&auto=format&fit=crop&q=60",
  "Sleeping Bag": "https://images.unsplash.com/photo-1558477280-1bfed08ea5db?w=500&auto=format&fit=crop&q=60",
  "GoPro Hero 11": "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop",
  "Bluetooth Karaoke Mic": "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop",
  
  "Circular Saw": "https://images.unsplash.com/photo-1642006953663-06f0387f5652?w=500&auto=format&fit=crop&q=60",
  "Camping Stove": "https://images.unsplash.com/photo-1522041350204-22285237eeca?w=500&auto=format&fit=crop&q=60",
  "Drone with Camera": "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&auto=format&fit=crop",
  "PA System": "https://plus.unsplash.com/premium_photo-1677159499898-b061fb5bd2d7?w=800&auto=format&fit=crop&q=60",
  
  "Tool Kit (100 pieces)": "https://plus.unsplash.com/premium_photo-1683140705462-11ed388653cf?w=500&auto=format&fit=crop&q=60",
  "Camping Chair Set": "https://images.unsplash.com/photo-1557756731-a94d1274f2ac?w=500&auto=format&fit=crop&q=60",
  "Ring Light": "https://plus.unsplash.com/premium_photo-1684611913202-479ff05703da?w=800&auto=format&fit=crop&q=60",
  "HDMI Projector": "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600&auto=format&fit=crop",
  
  // Fallback for the ones you created manually
  "Power Drill": "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop",
};

async function main() {
  console.log("🩹 Restoring real images from seed...");

  const assets = await prisma.asset.findMany();
  let patchedCount = 0;

  for (const asset of assets) {
    // If it has no images OR the image is a placeholder/broken
    if (!asset.imageUrls || asset.imageUrls.length === 0) {
      const mappedImage = imageMap[asset.name] || "https://images.unsplash.com/photo-1581147036324-c1c88bb6e02c?w=600"; // Default tool
      
      await prisma.asset.update({
        where: { id: asset.id },
        data: { imageUrls: [mappedImage] },
      });
      console.log(`✅ Restored: ${asset.name}`);
      patchedCount++;
    }
  }

  console.log(`\n🎉 Successfully restored images for ${patchedCount} assets.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
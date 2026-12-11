import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// ============================================================
// USERS (8 across 4 countries)
// ============================================================

const USERS = [
  // Nigeria (3 users)
  { name: "Chinedu Eze", email: "chinedu@test.com", country: "NG", state: "Lagos", city: "Lekki", phone: "+2348012345678" },
  { name: "Amara Okafor", email: "amara@test.com", country: "NG", state: "Lagos", city: "Ikeja", phone: "+2348023456789" },
  { name: "Tunde Balogun", email: "tunde@test.com", country: "NG", state: "Abuja (FCT)", city: "Wuse", phone: "+2348034567890" },
  
  // UK (2 users)
  { name: "Oliver Smith", email: "oliver@test.com", country: "GB", state: "England", city: "London", phone: "+447911123456" },
  { name: "Sophie Williams", email: "sophie@test.com", country: "GB", state: "Scotland", city: "Edinburgh", phone: "+447911234567" },
  
  // US (2 users)
  { name: "Michael Johnson", email: "michael@test.com", country: "US", state: "California", city: "San Francisco", phone: "+14155551234" },
  { name: "Sarah Chen", email: "sarah@test.com", country: "US", state: "New York", city: "New York City", phone: "+12125555678" },
  
  // Kenya (1 user)
  { name: "Wanjiru Kamau", email: "wanjiru@test.com", country: "KE", state: "Nairobi", city: "Westlands", phone: "+254712345678" },
];

// ============================================================
// EXACT SAME ASSET IMAGES FROM YOUR ORIGINAL SEED
// ============================================================

const images = {
  aliceDrill: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop",
  aliceTent: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&auto=format&fit=crop",
  aliceCamera: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop",
  aliceSpeaker: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop",
  
  bobBike: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&auto=format&fit=crop",
  bobProjector: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop",
  bobGrill: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop",
  bobKayak: "https://images.unsplash.com/photo-1588472235276-7638965471e2?w=800&auto=format&fit=crop&q=60",
  
  carolSander: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&auto=format&fit=crop",
  carolTent: "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=600&auto=format&fit=crop",
  carolDSLR: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&auto=format&fit=crop",
  carolSpeaker: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop",
  
  davidDriver: "https://plus.unsplash.com/premium_photo-1664299393728-f266be1ea835?w=500&auto=format&fit=crop&q=60",
  davidSleeping: "https://images.unsplash.com/photo-1558477280-1bfed08ea5db?w=500&auto=format&fit=crop&q=60",
  davidGoPro: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop",
  davidMic: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop",
  
  eveSaw: "https://images.unsplash.com/photo-1642006953663-06f0387f5652?w=500&auto=format&fit=crop&q=60",
  eveStove: "https://images.unsplash.com/photo-1522041350204-22285237eeca?w=500&auto=format&fit=crop&q=60",
  eveDrone: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&auto=format&fit=crop",
  evePA: "https://plus.unsplash.com/premium_photo-1677159499898-b061fb5bd2d7?w=800&auto=format&fit=crop&q=60",
  
  frankToolkit: "https://plus.unsplash.com/premium_photo-1683140705462-11ed388653cf?w=500&auto=format&fit=crop&q=60",
  frankChairs: "https://images.unsplash.com/photo-1557756731-a94d1274f2ac?w=500&auto=format&fit=crop&q=60",
  frankRing: "https://plus.unsplash.com/premium_photo-1684611913202-479ff05703da?w=800&auto=format&fit=crop&q=60",
  frankProjector: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600&auto=format&fit=crop",
};

// ============================================================
// THE EXACT 24 ASSET TEMPLATES FROM YOUR ORIGINAL SEED
// ============================================================

const ASSET_TEMPLATES = [
  { name: "Bosch Hammer Drill", category: "Tools", description: "18V cordless drill with 2 batteries.", dailyRate: 5000, image: images.aliceDrill },
  { name: "4-Person Camping Tent", category: "Camping", description: "Waterproof tent for weekend trips.", dailyRate: 3500, image: images.aliceTent },
  { name: "Sony A7 III Camera", category: "Photography", description: "Full-frame mirrorless with 50mm lens.", dailyRate: 15000, image: images.aliceCamera },
  { name: "Bluetooth Speaker", category: "Electronics", description: "Waterproof JBL speaker.", dailyRate: 2000, image: images.aliceSpeaker },
  
  { name: "Mountain Bike", category: "Other", description: "21-speed mountain bike.", dailyRate: 4000, image: images.bobBike },
  { name: "Portable Projector", category: "Electronics", description: "1080p projector, HDMI.", dailyRate: 8000, image: images.bobProjector },
  { name: "BBQ Grill", category: "Other", description: "Charcoal grill for parties.", dailyRate: 3000, image: images.bobGrill },
  { name: "Kayak", category: "Camping", description: "Single-seat kayak with paddle.", dailyRate: 6000, image: images.bobKayak },
  
  { name: "Electric Sander", category: "Tools", description: "Orbital sander with sandpaper.", dailyRate: 2500, image: images.carolSander },
  { name: "8-Person Tent", category: "Camping", description: "Family-sized tent.", dailyRate: 5000, image: images.carolTent },
  { name: "Canon DSLR", category: "Photography", description: "Canon 90D with kit lens.", dailyRate: 12000, image: images.carolDSLR },
  { name: "DJ Speaker System", category: "Electronics", description: "Party speaker with mic.", dailyRate: 10000, image: images.carolSpeaker },
  
  { name: "Impact Driver", category: "Tools", description: "Compact impact driver.", dailyRate: 3000, image: images.davidDriver },
  { name: "Sleeping Bag", category: "Camping", description: "Cold-weather sleeping bag.", dailyRate: 1500, image: images.davidSleeping },
  { name: "GoPro Hero 11", category: "Photography", description: "Action camera with mounts.", dailyRate: 6000, image: images.davidGoPro },
  { name: "Bluetooth Karaoke Mic", category: "Electronics", description: "Wireless mic.", dailyRate: 2000, image: images.davidMic },
  
  { name: "Circular Saw", category: "Tools", description: "7-inch circular saw.", dailyRate: 4000, image: images.eveSaw },
  { name: "Camping Stove", category: "Camping", description: "Portable gas stove.", dailyRate: 2000, image: images.eveStove },
  { name: "Drone with Camera", category: "Photography", description: "DJI Mini 3, 4K.", dailyRate: 20000, image: images.eveDrone },
  { name: "PA System", category: "Electronics", description: "Speaker + mic for events.", dailyRate: 12000, image: images.evePA },
  
  { name: "Tool Kit (100 pieces)", category: "Tools", description: "Complete home toolkit.", dailyRate: 3000, image: images.frankToolkit },
  { name: "Camping Chair Set", category: "Camping", description: "4 folding chairs.", dailyRate: 1500, image: images.frankChairs },
  { name: "Ring Light", category: "Photography", description: "18-inch ring light.", dailyRate: 3500, image: images.frankRing },
  { name: "HDMI Projector", category: "Other", description: "Full HD projector with screen.", dailyRate: 7000, image: images.frankProjector },
];

async function main() {
  console.log("🌱 Seeding database with diverse ownership...");

  console.log("🗑️  Clearing existing data...");
  await prisma.rental.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.asset.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.account.deleteMany({});
  await prisma.user.deleteMany({});

  const password = await bcrypt.hash("password123", 10);

  console.log("👥 Creating 8 users across 4 countries...");
  const createdUsers: any[] = [];
  
  for (const u of USERS) {
    const user = await prisma.user.create({
      data: {
        name: u.name,
        email: u.email,
        passwordHash: password,
        neighborhood: `${u.city}, ${u.state}`,
        phoneNumber: u.phone,
      },
    });
    createdUsers.push(user);
    console.log(`   ✅ ${u.name} (${u.city}, ${u.state})`);
  }

  console.log("\n🏷️  Creating assets with shuffled ownership...");
  
  // Shuffle asset templates
  const shuffledAssets = [...ASSET_TEMPLATES].sort(() => Math.random() - 0.5);
  
  let assetCount = 0;
  for (let i = 0; i < shuffledAssets.length; i++) {
    const template = shuffledAssets[i];
    // Assign to a random user
    const owner = createdUsers[Math.floor(Math.random() * createdUsers.length)];
    
    // Randomize createdAt within the last 30 days
    const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    
    await prisma.asset.create({
      data: {
        ownerId: owner.id,
        name: template.name,
        category: template.category,
        description: template.description,
        dailyRate: template.dailyRate,
        imageUrls: [template.image], // Wrapped in array
        neighborhood: owner.neighborhood,
        createdAt: createdAt,
      },
    });
    
    assetCount++;
  }

  console.log(`   ✅ Created ${assetCount} assets across ${createdUsers.length} owners`);
  console.log("\n🎉 Seed complete!");
  console.log("\n📋 Login credentials (all use password123):");
  USERS.forEach(u => console.log(`   ${u.email}`));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
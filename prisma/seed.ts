import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  const password = await bcrypt.hash("password123", 10);

  const users = [
    { name: "Alice Owner", email: "owner@test.com", neighborhood: "Lekki", phoneNumber: "08011111111" },
    { name: "Bob Borrower", email: "borrower@test.com", neighborhood: "Lekki", phoneNumber: "08022222222" },
    { name: "Carol Adeleke", email: "carol@test.com", neighborhood: "Lekki", phoneNumber: "08033333333" },
    { name: "David Balogun", email: "david@test.com", neighborhood: "Yaba", phoneNumber: "08044444444" },
    { name: "Eve Coker", email: "eve@test.com", neighborhood: "Yaba", phoneNumber: "08055555555" },
    { name: "Frank Danjuma", email: "frank@test.com", neighborhood: "Ikeja", phoneNumber: "08066666666" },
  ];

  const createdUsers = [];
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash: password },
    });
    createdUsers.push(user);
    console.log(`✅ User: ${user.name} (${user.neighborhood})`);
  }

  await prisma.asset.deleteMany({});
  console.log("🗑️  Cleared old assets");

  const images = {
    // Alice (Lekki)
    aliceDrill: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=600&auto=format&fit=crop",
    aliceTent: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&auto=format&fit=crop",
    aliceCamera: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop",
    aliceSpeaker: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop",
    
    // Bob (Lekki)
    bobBike: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600&auto=format&fit=crop",
    bobProjector: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop",
    bobGrill: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop",
    bobKayak: "https://images.unsplash.com/photo-1588472235276-7638965471e2?w=800&auto=format&fit=crop&q=60",
    
    // Carol (Lekki)
    carolSander: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600&auto=format&fit=crop",
    carolTent: "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=600&auto=format&fit=crop",
    carolDSLR: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&auto=format&fit=crop",
    carolSpeaker: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop",
    
    // David (Yaba)
    davidDriver: "https://plus.unsplash.com/premium_photo-1664299393728-f266be1ea835?w=500&auto=format&fit=crop&q=60",
    davidSleeping: "https://images.unsplash.com/photo-1558477280-1bfed08ea5db?w=500&auto=format&fit=crop&q=60",
    davidGoPro: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop",
    davidMic: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&auto=format&fit=crop",
    
    // Eve (Yaba)
    eveSaw: "https://images.unsplash.com/photo-1642006953663-06f0387f5652?w=500&auto=format&fit=crop&q=60",
    eveStove: "https://images.unsplash.com/photo-1522041350204-22285237eeca?w=500&auto=format&fit=crop&q=60",
    eveDrone: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&auto=format&fit=crop",
    evePA: "https://plus.unsplash.com/premium_photo-1677159499898-b061fb5bd2d7?w=800&auto=format&fit=crop&q=60",
    
    // Frank (Ikeja)
    frankToolkit: "https://plus.unsplash.com/premium_photo-1683140705462-11ed388653cf?w=500&auto=format&fit=crop&q=60",
    frankChairs: "https://images.unsplash.com/photo-1557756731-a94d1274f2ac?w=500&auto=format&fit=crop&q=60",
    frankRing: "https://plus.unsplash.com/premium_photo-1684611913202-479ff05703da?w=800&auto=format&fit=crop&q=60",
    frankProjector: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600&auto=format&fit=crop",
  };

  const assetsByOwner = {
    "owner@test.com": [
      { name: "Bosch Hammer Drill", category: "Tools", description: "18V cordless drill with 2 batteries.", dailyRate: 5000, imageUrls: [images.aliceDrill] },
      { name: "4-Person Camping Tent", category: "Camping", description: "Waterproof tent for weekend trips.", dailyRate: 3500, imageUrls: [images.aliceTent] },
      { name: "Sony A7 III Camera", category: "Photography", description: "Full-frame mirrorless with 50mm lens.", dailyRate: 15000, imageUrls: [images.aliceCamera] },
      { name: "Bluetooth Speaker", category: "Electronics", description: "Waterproof JBL speaker.", dailyRate: 2000, imageUrls: [images.aliceSpeaker] },
    ],
    "borrower@test.com": [
      { name: "Mountain Bike", category: "Other", description: "21-speed mountain bike.", dailyRate: 4000, imageUrls: [images.bobBike] },
      { name: "Portable Projector", category: "Electronics", description: "1080p projector, HDMI.", dailyRate: 8000, imageUrls: [images.bobProjector] },
      { name: "BBQ Grill", category: "Other", description: "Charcoal grill for parties.", dailyRate: 3000, imageUrls: [images.bobGrill] },
      { name: "Kayak", category: "Camping", description: "Single-seat kayak with paddle.", dailyRate: 6000, imageUrls: [images.bobKayak] },
    ],
    "carol@test.com": [
      { name: "Electric Sander", category: "Tools", description: "Orbital sander with sandpaper.", dailyRate: 2500, imageUrls: [images.carolSander] },
      { name: "8-Person Tent", category: "Camping", description: "Family-sized tent.", dailyRate: 5000, imageUrls: [images.carolTent] },
      { name: "Canon DSLR", category: "Photography", description: "Canon 90D with kit lens.", dailyRate: 12000, imageUrls: [images.carolDSLR] },
      { name: "DJ Speaker System", category: "Electronics", description: "Party speaker with mic.", dailyRate: 10000, imageUrls: [images.carolSpeaker] },
    ],
    "david@test.com": [
      { name: "Impact Driver", category: "Tools", description: "Compact impact driver.", dailyRate: 3000, imageUrls: [images.davidDriver] },
      { name: "Sleeping Bag", category: "Camping", description: "Cold-weather sleeping bag.", dailyRate: 1500, imageUrls: [images.davidSleeping] },
      { name: "GoPro Hero 11", category: "Photography", description: "Action camera with mounts.", dailyRate: 6000, imageUrls: [images.davidGoPro] },
      { name: "Bluetooth Karaoke Mic", category: "Electronics", description: "Wireless mic.", dailyRate: 2000, imageUrls: [images.davidMic] },
    ],
    "eve@test.com": [
      { name: "Circular Saw", category: "Tools", description: "7-inch circular saw.", dailyRate: 4000, imageUrls: [images.eveSaw] },
      { name: "Camping Stove", category: "Camping", description: "Portable gas stove.", dailyRate: 2000, imageUrls: [images.eveStove] },
      { name: "Drone with Camera", category: "Photography", description: "DJI Mini 3, 4K.", dailyRate: 20000, imageUrls: [images.eveDrone] },
      { name: "PA System", category: "Electronics", description: "Speaker + mic for events.", dailyRate: 12000, imageUrls: [images.evePA] },
    ],
    "frank@test.com": [
      { name: "Tool Kit (100 pieces)", category: "Tools", description: "Complete home toolkit.", dailyRate: 3000, imageUrls: [images.frankToolkit] },
      { name: "Camping Chair Set", category: "Camping", description: "4 folding chairs.", dailyRate: 1500, imageUrls: [images.frankChairs] },
      { name: "Ring Light", category: "Photography", description: "18-inch ring light.", dailyRate: 3500, imageUrls: [images.frankRing] },
      { name: "HDMI Projector", category: "Other", description: "Full HD projector with screen.", dailyRate: 7000, imageUrls: [images.frankProjector] },
    ],
  };

  let assetCount = 0;
  for (const user of createdUsers) {
    const assets = assetsByOwner[user.email as keyof typeof assetsByOwner];
    if (!assets) continue;
    for (const a of assets) {
      await prisma.asset.create({
        data: { ...a, ownerId: user.id, neighborhood: user.neighborhood },
      });
      assetCount++;
    }
  }

  console.log(`✅ Created ${assetCount} assets across ${createdUsers.length} users`);
  console.log("🎉 Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
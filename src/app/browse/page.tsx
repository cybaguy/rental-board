import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { AssetCard } from "@/components/AssetCard";
import Link from "next/link";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

export default async function BrowsePage() {
  // Fetch all assets, including the owner's name
  const assets = await prisma.asset.findMany({
    include: {
      owner: {
        select: { name: true },
      },
    },
    orderBy: { id: "desc" }, // Newest first
  });

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 md:px-6 md:py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Browse Assets</h1>
            <p className="text-gray-600 mt-1">Borrow tools from your neighbors.</p>
          </div>
          <Link
            href="/"
            className="text-gray-500 hover:text-gray-900 font-medium"
          >
            ← Home
          </Link>
        </div>

        {assets.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">No assets listed yet.</p>
            <Link href="/dashboard/new" className="text-gray-900 font-semibold mt-2 inline-block">
              Be the first to list an item
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {assets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
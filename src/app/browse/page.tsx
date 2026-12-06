import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AssetCard } from "@/components/AssetCard";
import Link from "next/link";

export default async function BrowsePage() {
  const session = await getServerSession(authOptions);
  const userId = session?.user ? (session.user as any).id : null;

  const assets = await prisma.asset.findMany({
    where: userId ? { ownerId: { not: userId } } : {},
    include: {
      owner: { select: { name: true } },
    },
    orderBy: { id: "desc" },
  });

  const activeRequests = userId
    ? await prisma.rental.findMany({
        where: {
          borrowerId: userId,
          status: { in: ["PENDING", "APPROVED"] },
        },
        select: { assetId: true, status: true },
      })
    : [];

  const requestMap = new Map(
    activeRequests.map((r) => [r.assetId, r.status])
  );

  // Compute per-owner trust stats
  const ownerIds = assets.map((a) => a.ownerId);
  const uniqueOwnerIds = [...new Set(ownerIds)];

  const ownerStats = new Map<string, { completed: number; total: number }>();

  if (uniqueOwnerIds.length > 0) {
    const allRelevantRentals = await prisma.rental.findMany({
      where: {
        OR: [
          { asset: { ownerId: { in: uniqueOwnerIds } } },
          { borrowerId: { in: uniqueOwnerIds } },
        ],
        status: { in: ["RETURNED", "CANCELLED", "DECLINED"] },
      },
      select: {
        status: true,
        borrowerId: true,
        asset: { select: { ownerId: true } },
      },
    });

    for (const r of allRelevantRentals) {
      const parties = [r.asset.ownerId, r.borrowerId];
      for (const partyId of parties) {
        if (!uniqueOwnerIds.includes(partyId)) continue;
        if (!ownerStats.has(partyId)) {
          ownerStats.set(partyId, { completed: 0, total: 0 });
        }
        const stats = ownerStats.get(partyId)!;
        stats.total++;
        if (r.status === "RETURNED") stats.completed++;
      }
    }
  }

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
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {assets.map((asset) => (
              <AssetCard
                key={asset.id}
                asset={asset}
                requestStatus={requestMap.get(asset.id)}
                ownerStats={
                  ownerStats.get(asset.ownerId) ?? { completed: 0, total: 0 }
                }
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AssetCard } from "@/components/AssetCard";
import Link from "next/link";


export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login");
  }

  // Fetch only this user's assets
  const assets = await prisma.asset.findMany({
    where: {
      ownerId: (session.user as any).id,
    },
    orderBy: { id: "desc" },
  });

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 md:px-6 md:py-12">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
            <p className="text-gray-600 mt-1">Assets you're renting out.</p>
          </div>
          <Link
            href="/dashboard/new"
            className="bg-gray-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
          >
            + List New Asset
          </Link>
        </div>

        {assets.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">You haven't listed any assets yet.</p>
            <Link href="/dashboard/new" className="text-gray-900 font-semibold mt-2 inline-block">
              List your first item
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
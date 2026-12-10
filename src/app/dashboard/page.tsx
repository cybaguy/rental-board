import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ToggleAssetButton } from "@/components/ToggleAssetButton";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const assets = await prisma.asset.findMany({
    where: { ownerId: userId },
    orderBy: { id: "desc" },
  });

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      <main className="max-w-[1280px] mx-auto px-6 py-12">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2">My Dashboard</h1>
            <p className="text-gray-500 font-medium">Manage your listings and incoming requests.</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Link 
              href="/dashboard/requests" 
              className="flex-1 md:flex-none text-center bg-gray-100 text-gray-900 px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
            >
              View Requests
            </Link>
            <Link 
              href="/dashboard/new" 
              className="flex-1 md:flex-none text-center bg-[#583cfb] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#472fc7] shadow-md transition-colors"
            >
              + List New
            </Link>
          </div>
        </div>

        <h2 className="text-xl font-bold mb-6">Your listings ({assets.length})</h2>

        {assets.length === 0 ? (
          <div className="text-center py-24 bg-gray-50 rounded-2xl border border-gray-200">
            <p className="text-gray-500 mb-4 font-medium">You haven't listed any assets yet.</p>
            <Link href="/dashboard/new" className="text-slate-900 font-bold underline">
              List your first item
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {assets.map((asset) => (
              <Link 
                key={asset.id} 
                href={`/assets/${asset.id}`} 
                className={`group block ${!asset.isActive ? 'opacity-60 grayscale' : ''}`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-gray-100 mb-3">
                  <img
                    src={asset.imageUrls[0]}
                    alt={asset.name}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                  
                  {/* Status Badge */}
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm">
                    {asset.isActive ? "Active" : "Delisted"}
                  </div>

                  {/* Toggle Button */}
                  <ToggleAssetButton assetId={asset.id} isActive={asset.isActive} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg leading-tight truncate">{asset.name}</h3>
                  <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                    <span>{asset.category}</span>
                    <span className="text-gray-400">•</span>
                    <span>{asset.neighborhood}</span>
                  </div>
                  <div className="mt-1.5 font-bold text-gray-900 text-base">
                    ₦{asset.dailyRate.toLocaleString()}<span className="font-normal text-gray-500"> / day</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
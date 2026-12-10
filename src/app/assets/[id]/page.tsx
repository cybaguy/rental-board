import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { RentalRequestForm } from "@/components/RentalRequestForm";
import { TrustBadge } from "@/components/TrustBadge";
import { Separator } from "@/components/ui/separator";

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, neighborhood: true } },
    },
  });

  if (!asset) notFound();

  const isOwner = session?.user && (session.user as any).id === asset.ownerId;
  const isLoggedIn = !!session?.user;

  // Fetch owner trust stats
  const ownerStatsRaw = await prisma.rental.findMany({
    where: {
      OR: [{ asset: { ownerId: asset.ownerId } }, { borrowerId: asset.ownerId }],
      status: { in: ["RETURNED", "CANCELLED", "DECLINED"] },
    },
    select: { status: true, borrowerId: true, asset: { select: { ownerId: true } } },
  });

  let completed = 0;
  let total = 0;
  for (const r of ownerStatsRaw) {
    const parties = [r.asset.ownerId, r.borrowerId];
    for (const partyId of parties) {
      if (partyId === asset.ownerId) {
        total++;
        if (r.status === "RETURNED") completed++;
      }
    }
  }
  const ownerStats = { completed, total };

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      <main className="max-w-[1280px] mx-auto px-6 py-8">
        
        <Link href="/browse" className="text-sm font-semibold text-gray-500 hover:text-gray-900 mb-6 inline-flex items-center gap-1">
          ← Back to Browse
        </Link>

        {/* Single Large Image */}
        <div className="w-full h-[400px] md:h-[500px] overflow-hidden rounded-2xl bg-gray-100 mb-8">
          <img
            src={asset.imageUrls[0]}
            alt={asset.name}
            className="object-cover w-full h-full"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT COLUMN: Details */}
          <div className="lg:col-span-7">
            
            <div className="mb-6">
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">{asset.name}</h1>
              
              {/* Real Specs: Category, Neighborhood, Trust */}
              <div className="flex items-center gap-3 text-sm text-gray-600 mb-4">
                <span className="font-semibold text-gray-900 bg-gray-100 px-2 py-1 rounded-md">{asset.category}</span>
                <span className="text-gray-400">•</span>
                <span className="font-medium">{asset.neighborhood}</span>
                <span className="text-gray-400">•</span>
                <TrustBadge stats={ownerStats} />
              </div>
            </div>

            <Separator className="my-8" />

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-base">
                {asset.description}
              </p>
            </div>

            <Separator className="my-8" />

            {/* Real Owner Info */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About the owner</h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-2xl">
                  {asset.owner.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-lg">{asset.owner.name}</p>
                  <p className="text-sm text-gray-500">Lives in {asset.owner.neighborhood}</p>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Booking Card */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 bg-white rounded-2xl border border-gray-200 shadow-[0_6px_16px_rgba(0,0,0,0.12)] p-6">
              
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-3xl font-extrabold text-gray-900">₦{asset.dailyRate.toLocaleString()}</span>
                <span className="text-gray-500 font-medium">/ day</span>
              </div>

              {isOwner ? (
                <div className="bg-blue-50 text-blue-800 p-5 rounded-xl text-sm font-medium text-center">
                  This is your own listing.{" "}
                  <Link href="/dashboard" className="underline font-bold">
                    Go to dashboard
                  </Link>
                </div>
              ) : !isLoggedIn ? (
                <div className="bg-gray-50 border border-gray-200 p-6 rounded-xl text-center">
                  <p className="text-sm text-gray-600 mb-4 font-medium">You need to be logged in to request this item.</p>
                  <Link 
                    href={`/login?callbackUrl=/assets/${asset.id}`} 
                    className="block w-full bg-[#583cfb] text-white py-3 rounded-lg font-bold hover:bg-[#472fc7] transition-colors"
                  >
                    Log in to Book
                  </Link>
                </div>
              ) : (
                <RentalRequestForm assetId={asset.id} dailyRate={asset.dailyRate} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
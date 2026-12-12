import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { TrustBadge } from "@/components/TrustBadge";
import { CATEGORIES } from "@/lib/constants";
import { LocationFilterPopover } from "@/components/LocationFilterPopover";
import { SafeImage } from "@/components/SafeImage";
import { isDemoUser } from "@/lib/demo";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; location?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const userId = session?.user ? (session.user as any).id : null;
  const params = await searchParams;

  const query: any = {
    isActive: true,
  };

  // Fetch demo user IDs for filtering
  const demoLister = await prisma.user.findUnique({ 
    where: { email: "demo-lister@demo.local" },
    select: { id: true } 
  });
  const demoRenter = await prisma.user.findUnique({ 
    where: { email: "demo-renter@demo.local" },
    select: { id: true } 
  });

  const isDemoRenter = session?.user?.email === "demo-renter@demo.local";
  const isDemoLister = session?.user?.email === "demo-lister@demo.local";

  if (isDemoRenter) {
    // Demo Renter: ONLY sees Demo Lister's assets
    query.ownerId = demoLister?.id;
  } else if (isDemoLister) {
    // Demo Lister: sees nothing on browse (they are the ones being rented from)
    query.ownerId = demoRenter?.id;
  } else {
    // Real users: don't see their own assets, AND don't see demo assets
    const excludedIds: string[] = [];
    if (userId) excludedIds.push(userId);
    if (demoLister) excludedIds.push(demoLister.id);
    if (demoRenter) excludedIds.push(demoRenter.id);
    
    query.ownerId = { notIn: excludedIds };
  }

  // Search & Filter Logic
  if (params.q) {
    query.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { description: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.category) query.category = params.category;
  if (params.location) query.neighborhood = { contains: params.location, mode: "insensitive" };

  const assets = await prisma.asset.findMany({
    where: query,
    include: { owner: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  const activeRequests = userId
    ? await prisma.rental.findMany({
        where: { borrowerId: userId, status: { in: ["PENDING", "APPROVED"] } },
        select: { assetId: true, status: true },
      })
    : [];
  const requestMap = new Map(activeRequests.map((r) => [r.assetId, r.status]));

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
        if (!ownerStats.has(partyId))
          ownerStats.set(partyId, { completed: 0, total: 0 });
        const stats = ownerStats.get(partyId)!;
        stats.total++;
        if (r.status === "RETURNED") stats.completed++;
      }
    }
  }

  function buildUrl(overrides: Record<string, string | undefined>) {
    const newParams = new URLSearchParams();
    if (params.q) newParams.set("q", params.q);
    if (params.category) newParams.set("category", params.category);
    if (params.location) newParams.set("location", params.location);
    for (const [key, value] of Object.entries(overrides)) {
      if (value === undefined) newParams.delete(key);
      else newParams.set(key, value);
    }
    const str = newParams.toString();
    return str ? `/browse?${str}` : "/browse";
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="relative bg-slate-900 py-24 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Borrow tools from your neighbors
          </h1>
          <form
            action="/browse"
            method="GET"
            className="bg-white rounded-full p-1.5 flex items-center shadow-lg max-w-2xl mx-auto w-full"
          >
            <input
              type="text"
              name="q"
              defaultValue={params.q || ""}
              placeholder="Search for a tool..."
              className="flex-1 min-w-0 px-4 py-2 md:px-6 md:py-3 outline-none text-gray-900 bg-transparent rounded-full text-sm md:text-base"
            />
            <button
              type="submit"
              className="flex-shrink-0 bg-slate-900 text-white px-5 py-2 md:px-8 md:py-3 rounded-full font-semibold hover:bg-slate-800 text-sm md:text-base"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="flex gap-3 overflow-x-auto pb-6 mb-8 scrollbar-hide">
          <Link
            href="/browse"
            className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
              !params.category && !params.location
                ? "bg-slate-900 text-white"
                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            All
          </Link>

          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={buildUrl({ category: params.category === cat ? undefined : cat })}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                params.category === cat
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {cat}
            </Link>
          ))}

          {params.location ? (
            <Link
              href={buildUrl({ location: undefined })}
              className="px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap bg-blue-100 text-blue-900 hover:bg-blue-200 border border-blue-200"
            >
              📍 {params.location} ✕
            </Link>
          ) : (
            <LocationFilterPopover currentParams={params} />
          )}
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {params.q
              ? `Results for "${params.q}"`
              : params.category && params.location
              ? `${params.category} in ${params.location}`
              : params.category
              ? `${params.category} listings`
              : params.location
              ? `Items in ${params.location}`
              : "Available now"}
          </h2>
        </div>

        {assets.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-gray-500">No assets found.</p>
            {(params.q || params.category || params.location) && (
              <Link
                href="/browse"
                className="text-slate-900 font-semibold mt-2 inline-block hover:underline"
              >
                Clear all filters
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {assets.map((asset) => {
              const stats = ownerStats.get(asset.ownerId) || { completed: 0, total: 0 };
              return (
                <Link
                  key={asset.id}
                  href={`/assets/${asset.id}`}
                  className="group block"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-gray-100 mb-3">
                    <SafeImage
                      src={asset.imageUrls[0]}
                      alt={asset.name}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    {requestMap.get(asset.id) === "PENDING" && (
                      <div className="absolute bottom-3 left-3 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                        Pending Request
                      </div>
                    )}
                    {requestMap.get(asset.id) === "APPROVED" && (
                      <div className="absolute bottom-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                        Approved
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-gray-900 text-lg leading-tight truncate">
                        {asset.name}
                      </h3>
                      <TrustBadge stats={stats} />
                    </div>

                    <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                      <span>{asset.category}</span>
                      <span className="text-gray-400">•</span>
                      <span>{asset.neighborhood}</span>
                    </div>

                    <div className="mt-1.5 text-sm text-gray-500">
                      Listed by {asset.owner?.name}
                    </div>

                    <div className="mt-1.5 font-bold text-gray-900 text-base">
                      ₦{asset.dailyRate.toLocaleString()}
                      <span className="font-normal text-gray-500"> / day</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
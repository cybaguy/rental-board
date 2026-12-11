import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ApproveRentalButton } from "@/components/ApproveRentalButton";
import { DeclineRentalButton } from "@/components/DeclineRentalButton";
import { MarkReturnedButton } from "@/components/MarkReturnedButton";
import { TrustBadge } from "@/components/TrustBadge";

type FilterKey = "all" | "PENDING" | "APPROVED" | "HISTORY";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "HISTORY", label: "History" },
];

const HISTORY_STATUSES = ["DECLINED", "CANCELLED", "RETURNED"] as const;

export default async function DashboardRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id as string;

  const params = await searchParams;
  const rawFilter = params.status?.toUpperCase();
  const activeFilter: FilterKey =
    rawFilter === "PENDING" || rawFilter === "APPROVED" || rawFilter === "HISTORY"
      ? (rawFilter as FilterKey)
      : "all";

  const statusWhere =
    activeFilter === "all"
      ? {}
      : activeFilter === "HISTORY"
      ? { status: { in: [...HISTORY_STATUSES] } }
      : { status: activeFilter };

  const requests = await prisma.rental.findMany({
    where: { asset: { ownerId: userId }, ...statusWhere },
    include: {
      asset: {
        select: { id: true, name: true, imageUrls: true, dailyRate: true },
      },
      borrower: {
        select: { id: true, name: true, phoneNumber: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const countsRaw = await prisma.rental.groupBy({
    by: ["status"],
    where: { asset: { ownerId: userId } },
    _count: { status: true },
  });

  const counts: Record<string, number> = {};
  for (const row of countsRaw) {
    counts[row.status] = row._count.status;
  }

  function getTabCount(key: FilterKey): number {
    if (key === "all") {
      return (
        (counts.PENDING ?? 0) +
        (counts.APPROVED ?? 0) +
        (counts.DECLINED ?? 0) +
        (counts.CANCELLED ?? 0) +
        (counts.RETURNED ?? 0)
      );
    }
    if (key === "HISTORY") {
      return (
        (counts.DECLINED ?? 0) +
        (counts.CANCELLED ?? 0) +
        (counts.RETURNED ?? 0)
      );
    }
    return counts[key] ?? 0;
  }

  // Compute borrower trust stats
  const uniqueBorrowerIds = [...new Set(requests.map((r) => r.borrowerId))];
  const borrowerStats = new Map<string, { completed: number; total: number }>();

  if (uniqueBorrowerIds.length > 0) {
    const allRentals = await prisma.rental.findMany({
      where: {
        OR: [
          { borrowerId: { in: uniqueBorrowerIds } },
          { asset: { ownerId: { in: uniqueBorrowerIds } } },
        ],
        status: { in: ["RETURNED", "CANCELLED", "DECLINED"] },
      },
      select: {
        status: true,
        borrowerId: true,
        asset: { select: { ownerId: true } },
      },
    });

    for (const r of allRentals) {
      const parties = [r.asset.ownerId, r.borrowerId];
      for (const partyId of parties) {
        if (!uniqueBorrowerIds.includes(partyId)) continue;
        if (!borrowerStats.has(partyId)) {
          borrowerStats.set(partyId, { completed: 0, total: 0 });
        }
        const stats = borrowerStats.get(partyId)!;
        stats.total++;
        if (r.status === "RETURNED") stats.completed++;
      }
    }
  }

  const emptyMessage: Record<FilterKey, string> = {
    all: "No rental requests yet. Your listed items will appear here when someone requests them.",
    PENDING: "No pending requests.",
    APPROVED: "No approved rentals.",
    HISTORY: "No past activity yet.",
  };

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 md:px-6 md:py-12">
      <div className="max-w-4xl mx-auto">
        
        {/* FIXED HEADER FOR MOBILE */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Incoming Requests
            </h1>
            <p className="text-gray-600 mt-1">
              Rental requests for your listed assets.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 px-4 py-2.5 rounded-lg transition-colors w-full sm:w-auto shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {FILTERS.map((f) => {
            const count = getTabCount(f.key);
            const isActive = activeFilter === f.key;
            return (
              <Link
                key={f.key}
                href={
                  f.key === "all"
                    ? "/dashboard/requests"
                    : `/dashboard/requests?status=${f.key}`
                }
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                }`}
              >
                {f.label}
                <span
                  className={`ml-2 text-xs ${
                    isActive ? "text-gray-300" : "text-gray-400"
                  }`}
                >
                  {count}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Content */}
        {requests.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">{emptyMessage[activeFilter]}</p>
            {activeFilter !== "all" && (
              <Link
                href="/dashboard/requests"
                className="text-gray-900 font-semibold mt-2 inline-block"
              >
                View all requests
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((rental) => {
              const days = Math.max(
                1,
                Math.ceil(
                  (new Date(rental.endDate).getTime() -
                    new Date(rental.startDate).getTime()) /
                    (1000 * 60 * 60 * 24)
                )
              );
              const total = days * rental.asset.dailyRate;

              const startStr = new Date(rental.startDate).toLocaleDateString(
                "en-US",
                { month: "short", day: "numeric" }
              );
              const endStr = new Date(rental.endDate).toLocaleDateString(
                "en-US",
                { month: "short", day: "numeric" }
              );

              const showContact =
                rental.status === "APPROVED" || rental.status === "RETURNED";

              return (
                <div
                  key={rental.id}
                  className="bg-white rounded-xl border border-gray-200 p-4"
                >
                  <div className="flex gap-4">
                    <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={rental.asset.imageUrls[0] || "/placeholder.svg"}
                        alt={rental.asset.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <h3 className="font-bold text-gray-900">
                            {rental.asset.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <p className="text-sm text-gray-500">
                              Requested by {rental.borrower.name}
                            </p>
                            <TrustBadge
                              stats={
                                borrowerStats.get(rental.borrowerId) ?? {
                                  completed: 0,
                                  total: 0,
                                }
                              }
                            />
                          </div>
                        </div>
                        <StatusBadge status={rental.status} />
                      </div>

                      <p className="text-sm text-gray-600 mt-2">
                        {startStr} → {endStr} · {days} day
                        {days > 1 ? "s" : ""} · ₦{total.toLocaleString()}
                      </p>

                      {showContact && (
                        <div className="mt-2 bg-green-50 text-green-800 border border-green-200 px-3 py-2 rounded-md text-sm">
                          Contact: {rental.borrower.phoneNumber}
                        </div>
                      )}
                    </div>
                  </div>

                  {(rental.status === "PENDING" ||
                    rental.status === "APPROVED") && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                      {rental.status === "PENDING" && (
                        <>
                          <ApproveRentalButton rentalId={rental.id} />
                          <DeclineRentalButton rentalId={rental.id} />
                        </>
                      )}
                      {rental.status === "APPROVED" && (
                        <MarkReturnedButton rentalId={rental.id} />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-yellow-50 text-yellow-800 border-yellow-200",
    APPROVED: "bg-green-50 text-green-800 border-green-200",
    DECLINED: "bg-red-50 text-red-800 border-red-200",
    CANCELLED: "bg-gray-50 text-gray-700 border-gray-200",
    RETURNED: "bg-gray-50 text-gray-700 border-gray-200",
  };
  return (
    <span
      className={`text-xs font-medium px-2 py-1 rounded-md border ${styles[status]}`}
    >
      {status}
    </span>
  );
}
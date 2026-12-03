import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { RentalRequestForm } from "@/components/RentalRequestForm";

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
      owner: {
        select: { name: true, neighborhood: true },
      },
    },
  });

  if (!asset) {
    notFound();
  }

  const isOwner = session?.user && (session.user as any).id === asset.ownerId;
  const isLoggedIn = !!session?.user;

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 md:px-6 md:py-12">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/browse"
          className="text-gray-500 hover:text-gray-900 font-medium mb-6 inline-block"
        >
          ← Back to Browse
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <img
              src={asset.imageUrl}
              alt={asset.name}
              className="w-full h-80 object-cover"
            />
          </div>

          {/* Details + Form */}
          <div>
            <div className="mb-2 flex gap-2">
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                {asset.category}
              </span>
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                {asset.neighborhood}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {asset.name}
            </h1>
            <p className="text-2xl font-bold text-gray-900 mb-4">
              ₦{asset.dailyRate.toLocaleString()}
              <span className="text-base font-normal text-gray-500"> / day</span>
            </p>
            <p className="text-gray-700 mb-6 leading-relaxed">
              {asset.description}
            </p>

            <div className="text-sm text-gray-500 mb-6">
              Listed by <strong>{asset.owner.name}</strong>
            </div>

            {/* Conditional: form or message */}
            {isOwner ? (
              <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm">
                This is your own listing.{" "}
                <Link href="/dashboard" className="underline font-semibold">
                  Go to dashboard
                </Link>
              </div>
            ) : !isLoggedIn ? (
              <div className="bg-gray-100 p-4 rounded-lg text-sm">
                <Link href="/login" className="font-semibold text-gray-900 underline">
                  Log in
                </Link>{" "}
                to request this item.
              </div>
            ) : (
              <RentalRequestForm
                assetId={asset.id}
                dailyRate={asset.dailyRate}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
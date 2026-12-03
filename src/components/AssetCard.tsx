import Link from "next/link";
import { Asset, User } from "@/generated/prisma/client";

type AssetCardProps = {
  asset: Asset & { owner?: Partial<User> };
};

export function AssetCard({ asset }: AssetCardProps) {
  return (
    <Link href={`/assets/${asset.id}`} className="block group">
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm group-hover:shadow-md group-hover:border-gray-300 transition-all">
        <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
          <img
            src={asset.imageUrl}
            alt={asset.name}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3 bg-white/90 px-2 py-1 rounded text-sm font-semibold text-gray-900">
            ₦{asset.dailyRate.toLocaleString()} / day
          </div>
        </div>
        
        <div className="p-4">
          <h3 className="font-bold text-gray-900 text-lg leading-tight truncate">
            {asset.name}
          </h3>
          <p className="text-sm text-gray-500 mb-3 line-clamp-2">
            {asset.description}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span className="bg-gray-100 px-2 py-1 rounded">{asset.category}</span>
            <span>{asset.neighborhood}</span>
          </div>
          {asset.owner && (
            <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
              Listed by {asset.owner.name}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
import Image from "next/image";
import { Asset, User } from "@/generated/prisma/client";

// We accept an asset, and optionally the owner (for the browse page)
type AssetCardProps = {
  asset: Asset & { owner?: Partial<User> };
};

export function AssetCard({ asset }: AssetCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-48 w-full bg-gray-100">
        {/* Using standard img for local uploads to keep it simple, but Next Image is in imports */}
        <img
          src={asset.imageUrl}
          alt={asset.name}
          className="object-cover w-full h-full"
        />
        <div className="absolute top-3 right-3 bg-white/90 px-2 py-1 rounded text-sm font-semibold text-gray-900">
          ₦{asset.dailyRate.toLocaleString()} / day
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-gray-900 text-lg leading-tight truncate">
            {asset.name}
          </h3>
        </div>
        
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
  );
}
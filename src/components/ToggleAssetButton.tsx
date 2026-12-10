"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ToggleAssetButton({ assetId, isActive }: { assetId: string; isActive: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);

    try {
      const res = await fetch(`/api/assets/${assetId}`, { method: "PATCH" });
      if (res.ok) {
        router.refresh();
      } else {
        alert("Failed to update status");
      }
    } catch {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`absolute top-3 right-3 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-bold shadow-sm z-10 transition-colors disabled:opacity-50 ${
        isActive 
          ? "bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-600" 
          : "bg-slate-900 text-white hover:bg-slate-700"
      }`}
    >
      {loading ? "..." : isActive ? "Delist" : "Relist"}
    </button>
  );
}
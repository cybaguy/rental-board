"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ResetDemoButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    if (!confirm("Reset demo data? This will wipe any changes you made.")) return;
    setLoading(true);
    
    const res = await fetch("/api/demo/reset", { method: "POST" });
    
    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      alert("Reset failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleReset}
      disabled={loading}
      className="text-xs font-bold text-orange-600 hover:text-orange-800 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-50"
    >
      {loading ? "Resetting..." : "🔄 Reset Demo"}
    </button>
  );
}
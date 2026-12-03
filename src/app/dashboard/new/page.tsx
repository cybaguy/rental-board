"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NEIGHBORHOODS, CATEGORIES } from "@/lib/constants";

export default function NewAssetPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const res = await fetch("/api/assets", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      const body = await res.json();
      setError(body.error || "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">List a new asset</h1>
        
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="name" placeholder="Asset Name (e.g. Bosch Drill)" required className="w-full px-4 py-3 border rounded-lg" />
          
          {/* Dropdown for Category */}
          <select name="category" required className="w-full px-4 py-3 border rounded-lg bg-white">
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <textarea name="description" placeholder="Condition, accessories included, etc." required rows={3} className="w-full px-4 py-3 border rounded-lg" />
          
          <input name="dailyRate" type="number" placeholder="Daily Rate (₦)" required className="w-full px-4 py-3 border rounded-lg" />

          {/* Dropdown for Neighborhood */}
          <select name="neighborhood" required className="w-full px-4 py-3 border rounded-lg bg-white">
            <option value="">Select your neighborhood</option>
            {NEIGHBORHOODS.map((hood) => (
              <option key={hood} value={hood}>{hood}</option>
            ))}
          </select>

          <input name="image" type="file" accept="image/*" required className="w-full px-4 py-3 border rounded-lg" />
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Create Listing"}
          </button>
        </form>
      </div>
    </main>
  );
}
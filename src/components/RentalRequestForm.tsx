"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RentalRequestForm({
  assetId,
  dailyRate,
}: {
  assetId: string;
  dailyRate: number;
}) {
  const router = useRouter();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const totalDays =
    startDate && endDate
      ? Math.max(
          0,
          Math.ceil(
            (new Date(endDate).getTime() - new Date(startDate).getTime()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/rentals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assetId, startDate, endDate }),
    });

    const data = await res.json();

    if (res.ok) {
      router.push("/my-rentals");
      router.refresh();
    } else {
      setError(data.error || "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl border border-gray-200 space-y-4"
    >
      <h2 className="font-bold text-gray-900 text-lg mb-2">Request Rental</h2>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Start Date
        </label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          required
          min={new Date().toISOString().split("T")[0]}
          className="w-full px-4 py-3 border rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          End Date
        </label>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          required
          min={startDate || new Date().toISOString().split("T")[0]}
          className="w-full px-4 py-3 border rounded-lg"
        />
      </div>

      {totalDays > 0 && (
        <div className="text-sm text-gray-600">
          {totalDays} day{totalDays > 1 ? "s" : ""} × ₦
          {dailyRate.toLocaleString()} ={" "}
          <strong className="text-gray-900">
            ₦{(totalDays * dailyRate).toLocaleString()}
          </strong>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || totalDays === 0}
        className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 disabled:opacity-50"
      >
        {loading ? "Sending request..." : "Send Request"}
      </button>
    </form>
  );
}
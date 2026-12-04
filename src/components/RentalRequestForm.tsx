"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Availability = {
  status: "available" | "pending" | "booked";
  message: string;
  pendingCount: number;
  bookedCount: number;
} | null;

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
  const [availability, setAvailability] = useState<Availability>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");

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

  // Debounced availability check
  useEffect(() => {
    if (!startDate || !endDate || totalDays <= 0) {
      setAvailability(null);
      setCheckError("");
      return;
    }

    const timer = setTimeout(async () => {
      setChecking(true);
      setCheckError("");
      try {
        const res = await fetch(
          `/api/rentals/availability?assetId=${assetId}&start=${startDate}&end=${endDate}`
        );

        // 🔍 Defensive: log status, handle non-JSON
        if (!res.ok) {
          if (res.status === 401) {
            setCheckError("Please log in to check availability.");
          } else {
            setCheckError("Could not check availability.");
          }
          setAvailability(null);
          return;
        }

        const data = await res.json();
        setAvailability(data);
      } catch (err) {
        console.error("Availability fetch failed:", err);
        setCheckError("Network error while checking availability.");
        setAvailability(null);
      } finally {
        setChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [assetId, startDate, endDate, totalDays]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId, startDate, endDate }),
      });

      // 🔍 Defensive: check content-type before parsing
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        setError(
          `Server error (${res.status}). The rental endpoint may not be built yet.`
        );
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (res.ok) {
        router.push("/my-rentals");
        router.refresh();
      } else {
        setError(data.error || "Something went wrong");
        setLoading(false);
      }
    } catch (err) {
      console.error("Rental submit failed:", err);
      setError("Network error — please try again.");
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

      {/* Availability states */}
      {checking && (
        <div className="text-sm text-gray-400">Checking availability...</div>
      )}

      {checkError && (
        <div className="bg-gray-50 text-gray-700 p-3 rounded-lg text-sm">
          {checkError}
        </div>
      )}

      {availability && availability.status === "available" && (
        <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
          ✓ These dates are available
        </div>
      )}

      {availability && availability.status === "pending" && (
        <div className="bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm">
          ⚠ {availability.message}
        </div>
      )}

      {availability && availability.status === "booked" && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
          ⚠ {availability.message}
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
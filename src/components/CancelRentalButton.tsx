"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CancelRentalButton({ rentalId }: { rentalId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCancel() {
    // Q3: confirmation dialog
    if (!confirm("Cancel this rental request? This cannot be undone.")) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/rentals/${rentalId}/cancel`, {
        method: "POST",
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        setError(`Server error (${res.status})`);
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (res.ok) {
        router.refresh(); // Re-fetch the server component
      } else {
        setError(data.error || "Failed to cancel");
        setLoading(false);
      }
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleCancel}
        disabled={loading}
        className="text-xs font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
      >
        {loading ? "Cancelling..." : "Cancel request"}
      </button>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
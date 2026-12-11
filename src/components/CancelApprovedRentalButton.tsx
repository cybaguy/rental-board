"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CancelApprovedRentalButton({ rentalId }: { rentalId: string }) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/rentals/${rentalId}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cancellationReason: "Cancelled by borrower after approval",
        }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        setError(`Server error (${res.status})`);
        setLoading(false);
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setShowConfirm(false);
        router.refresh();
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
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
      >
        Cancel rental
      </button>

      {showConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => !loading && setShowConfirm(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-gray-900 text-lg mb-2">
              Cancel this approved rental?
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              The owner will be notified. This cannot be undone. Please contact
              the owner directly if you need to discuss.
            </p>

            {error && <p className="text-xs text-red-600 mb-4">{error}</p>}

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={loading}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              >
                Keep it
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
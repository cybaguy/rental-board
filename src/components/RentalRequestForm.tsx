"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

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
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState<Availability>(null);
  const [checking, setChecking] = useState(false);

  const startDate = dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : "";
  const endDate = dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : "";

  const totalDays =
    startDate && endDate
      ? Math.max(0, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  useEffect(() => {
    if (!startDate || !endDate || totalDays <= 0) {
      setAvailability(null);
      return;
    }

    const timer = setTimeout(async () => {
      setChecking(true);
      try {
        const res = await fetch(`/api/rentals/availability?assetId=${assetId}&start=${startDate}&end=${endDate}`);
        if (res.ok) {
          const data = await res.json();
          setAvailability(data);
        }
      } catch {
        // silent
      } finally {
        setChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [assetId, startDate, endDate, totalDays]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!startDate || !endDate) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId, startDate, endDate }),
      });

      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("application/json")) {
        setError(`Server error (${res.status})`);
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
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }

  // Shared Calendar props to avoid duplication
  const calendarProps = {
    mode: "range" as const,
    defaultMonth: dateRange?.from || new Date(),
    selected: dateRange,
    onSelect: setDateRange,
    disabled: { before: new Date() },
    captionLayout: "dropdown" as const, // Enables Month & Year dropdowns
    fromYear: new Date().getFullYear(),
    toYear: new Date().getFullYear() + 5,
    className: "[&_.rdp-day_selected]:bg-slate-900 [&_.rdp-day_selected]:text-white [&_.rdp-day_range_middle]:bg-slate-100 [&_.rdp-day_range_middle]:text-slate-900",
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-gray-900">
      
      <div>
        <h2 className="font-bold text-lg mb-3">Select dates</h2>
        
        <div className="space-y-3">
          
          {/* Start Date */}
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className="w-full text-left bg-gray-100 border-none rounded-lg p-3 hover:bg-gray-200 focus:outline-none transition-colors"
                >
                  <div className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">Start date</div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{dateRange?.from ? format(dateRange.from, "MMM dd, yyyy") : "Add date"}</span>
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </button>
              }
            />
            <PopoverContent className="w-auto p-0 bg-white shadow-2xl border border-gray-200 rounded-xl z-[100] text-gray-900" align="start">
              {/* Desktop: 2 months. Mobile: 1 month */}
              <div className="hidden md:block">
                <Calendar {...calendarProps} numberOfMonths={2} />
              </div>
              <div className="block md:hidden">
                <Calendar {...calendarProps} numberOfMonths={1} />
              </div>
            </PopoverContent>
          </Popover>

          {/* End Date */}
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className="w-full text-left bg-gray-100 border-none rounded-lg p-3 hover:bg-gray-200 focus:outline-none transition-colors"
                >
                  <div className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1">End date</div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900">{dateRange?.to ? format(dateRange.to, "MMM dd, yyyy") : "Add date"}</span>
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </button>
              }
            />
            <PopoverContent className="w-auto p-0 bg-white shadow-2xl border border-gray-200 rounded-xl z-[100] text-gray-900" align="end">
              {/* Desktop: 2 months. Mobile: 1 month */}
              <div className="hidden md:block">
                <Calendar {...calendarProps} numberOfMonths={2} disabled={{ before: dateRange?.from || new Date() }} />
              </div>
              <div className="block md:hidden">
                <Calendar {...calendarProps} numberOfMonths={1} disabled={{ before: dateRange?.from || new Date() }} />
              </div>
            </PopoverContent>
          </Popover>

        </div>
      </div>

      {checking && <div className="text-sm text-gray-500">Checking availability...</div>}
      {availability && availability.status === "available" && (
        <div className="bg-green-50 text-green-700 p-2.5 rounded-lg text-sm font-medium">✓ Available</div>
      )}
      {availability && availability.status === "pending" && (
        <div className="bg-yellow-50 text-yellow-800 p-2.5 rounded-lg text-sm font-medium">⚠ {availability.message}</div>
      )}
      {availability && availability.status === "booked" && (
        <div className="bg-red-50 text-red-700 p-2.5 rounded-lg text-sm font-medium">⚠ {availability.message}</div>
      )}
      {error && <div className="bg-red-50 text-red-600 p-2.5 rounded-lg text-sm font-medium">{error}</div>}

      {totalDays > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <div className="flex justify-between text-base text-gray-600 mb-2">
            <span className="underline decoration-gray-400 decoration-dotted underline-offset-4">
              ₦{dailyRate.toLocaleString()} x {totalDays} day{totalDays > 1 ? "s" : ""}
            </span>
            <span>₦{(totalDays * dailyRate).toLocaleString()}</span>
          </div>
          <div className="flex justify-between font-bold text-lg text-gray-900 mt-3">
            <span>Total</span>
            <span>₦{(totalDays * dailyRate).toLocaleString()}</span>
          </div>
        </div>
      )}

      <Button 
        type="submit" 
        disabled={loading || totalDays === 0} 
        className="w-full h-12 text-base bg-[#583cfb] hover:bg-[#472fc7] text-white rounded-lg mt-2 font-bold shadow-md transition-colors"
      >
        {loading ? "Sending request..." : "Send Request"}
      </Button>
    </form>
  );
}
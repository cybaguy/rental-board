"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LOCATIONS } from "@/lib/locations";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface LocationFilterPopoverProps {
  currentParams: { q?: string; category?: string; location?: string };
}

export function LocationFilterPopover({
  currentParams,
}: LocationFilterPopoverProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [countryCode, setCountryCode] = useState("");
  const [stateName, setStateName] = useState("");
  const [neighborhood, setNeighborhood] = useState("");

  const selectedCountry = LOCATIONS.find((c) => c.code === countryCode);
  const availableStates = selectedCountry?.states || [];
  const selectedState = availableStates.find((s) => s.name === stateName);
  const availableCities = selectedState?.cities || [];

  useEffect(() => {
    setStateName("");
    setNeighborhood("");
  }, [countryCode]);

  useEffect(() => {
    setNeighborhood("");
  }, [stateName]);

  useEffect(() => {
    if (neighborhood && stateName) {
      // Build the new URL preserving existing params
      const newParams = new URLSearchParams();
      if (currentParams.q) newParams.set("q", currentParams.q);
      if (currentParams.category) newParams.set("category", currentParams.category);
      newParams.set("location", `${neighborhood}, ${stateName}`);
      
      router.push(`/browse?${newParams.toString()}`);
      setOpen(false);
      setCountryCode("");
      setStateName("");
      setNeighborhood("");
    }
  }, [neighborhood, stateName, router, currentParams]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button className="px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap bg-white border border-dashed border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-colors">
            📍 Add location
          </button>
        }
      />
      <PopoverContent
        className="w-72 p-4 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
        align="start"
      >
        <h3 className="font-bold text-sm text-gray-900 mb-3">
          Filter by location
        </h3>

        <div className="space-y-2">
          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">Select Country</option>
            {LOCATIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>

          {selectedCountry && (
            <select
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="">Select State</option>
              {availableStates.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          )}

          {selectedState && (
            <select
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="">Select Neighborhood</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
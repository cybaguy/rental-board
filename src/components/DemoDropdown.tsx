"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function DemoDropdown() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<"lister" | "renter" | null>(null);

  async function tryAs(role: "lister" | "renter") {
    setLoading(role);
    const email = role === "lister" ? "demo-lister@demo.local" : "demo-renter@demo.local";
    
    const res = await signIn("credentials", {
      email,
      password: "demo123",
      redirect: false,
    });
    
    if (res?.ok) {
      router.push(role === "lister" ? "/dashboard/requests" : "/my-rentals");
      router.refresh();
    } else {
      setLoading(null);
      alert("Demo login failed. Please try again.");
    }
  }

  return (
    <div className="relative w-full max-w-md mx-auto">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-3 bg-[#583cfb] text-white rounded-xl font-semibold hover:bg-[#472fc7] transition-colors cursor-pointer"
      >
        <span>🎯 Try Demo</span>
        <svg className={`w-5 h-5 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-20 overflow-hidden">
            <button
              onClick={() => tryAs("lister")}
              disabled={loading !== null}
              className="w-full text-left px-6 py-4 hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer border-b border-gray-100"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <p className="font-bold text-gray-900">
                    {loading === "lister" ? "Logging in..." : "Try as Lister"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    List assets, approve requests
                  </p>
                </div>
              </div>
            </button>
            <button
              onClick={() => tryAs("renter")}
              disabled={loading !== null}
              className="w-full text-left px-6 py-4 hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">🛒</span>
                <div>
                  <p className="font-bold text-gray-900">
                    {loading === "renter" ? "Logging in..." : "Try as Renter"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Browse and request rentals
                  </p>
                </div>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
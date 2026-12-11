"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export function LoginForm({ onSuccess }: { onSuccess?: () => void }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Get the callbackUrl from the URL, or default to /browse
  const callbackUrl = searchParams.get("callbackUrl") || "/browse";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      if (onSuccess) {
        // Modal case: close modal, stay on the current page, refresh data
        onSuccess();
        router.refresh();
      } else {
        // Full page case: navigate to the callback URL
        router.push(callbackUrl);
        router.refresh();
      }
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Log in with email</h1>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
            className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#583cfb] hover:bg-[#472fc7] text-white py-3.5 rounded-lg font-bold shadow-md transition-colors disabled:opacity-50 mt-2"
        >
          {loading ? "Logging in..." : "Continue"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{" "}
          <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-[#583cfb] font-bold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </>
  );
}
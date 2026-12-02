"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      router.push("/login");
    } else {
      const body = await res.json();
      setError(body.error || "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create an account</h1>
        
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="name" placeholder="Full Name" required className="w-full px-4 py-3 border rounded-lg" />
          <input name="email" type="email" placeholder="Email" required className="w-full px-4 py-3 border rounded-lg" />
          <input name="password" type="password" placeholder="Password" required className="w-full px-4 py-3 border rounded-lg" />
          <input name="neighborhood" placeholder="Neighborhood (e.g. Lekki)" required className="w-full px-4 py-3 border rounded-lg" />
          <input name="phoneNumber" placeholder="Phone Number" required className="w-full px-4 py-3 border rounded-lg" />
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account? <Link href="/login" className="text-gray-900 font-semibold">Log in</Link>
        </p>
      </div>
    </main>
  );
}
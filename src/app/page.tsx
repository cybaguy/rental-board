import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession(authOptions);
  const isLoggedIn = !!session?.user;

  return (
    <main className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Rental Board
        </h1>
        <p className="text-lg text-gray-600 mb-10">
          Borrow tools and gear from your neighbors.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/browse"
            className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-700 transition-colors"
          >
            Browse Assets
          </Link>

          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="bg-white text-gray-900 px-6 py-3 rounded-xl font-semibold border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="bg-white text-gray-900 px-6 py-3 rounded-xl font-semibold border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="bg-white text-gray-900 px-6 py-3 rounded-xl font-semibold border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
import Link from "next/link";
import { DemoDropdown } from "@/components/DemoDropdown";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Rental Board
        </h1>
        <p className="text-lg text-gray-600 mb-10">
          Borrow tools and gear from your neighbors.
        </p>

        <div className="space-y-4">
          {/* Real Auth */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/register"
              className="flex-1 bg-gray-900 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-gray-800 transition-colors"
            >
              Sign up
            </Link>
            <Link
              href="/login"
              className="flex-1 bg-white text-gray-900 border border-gray-300 px-6 py-3.5 rounded-xl font-bold hover:bg-gray-50 transition-colors"
            >
              Log in
            </Link>
          </div>

          {/* Divider */}
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="px-4 bg-[#faf9f6] text-sm text-gray-500">or</span>
            </div>
          </div>

          {/* Demo Dropdown */}
          <DemoDropdown />

          <p className="text-xs text-gray-400 pt-4">
            ⚠️ Demo mode: Please don't enter real personal details. Demo data is reset automatically.
          </p>
        </div>
      </div>
    </main>
  );
}
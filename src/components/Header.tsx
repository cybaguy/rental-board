"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuthModal } from "@/context/AuthModalContext";
import { useState } from "react";
import { ResetDemoButton } from "@/components/ResetDemoButton";
import { isDemoUser } from "@/lib/demo";

export function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { open } = useAuthModal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleAuthClick(e: React.MouseEvent, view: "login" | "register") {
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const isOnBrowse = pathname === "/browse";

    if (isDesktop && !isOnBrowse) {
      e.preventDefault();
      open(view);
    }
  }

  const isDemo = session?.user ? isDemoUser(session.user.email) : false;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="font-bold text-gray-900 text-lg">
          Rental Board
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-4">
          <Link href="/browse" className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors">
            Browse
          </Link>

          {status === "loading" ? (
            <span className="text-sm text-gray-400">...</span>
          ) : session?.user ? (
            <>
              <Link href="/my-rentals" className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors">
                My Rentals
              </Link>
              <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Dashboard
              </Link>
              <NotificationBell />
              <span className="text-sm text-gray-400">{session.user.name}</span>
              
              {/* RESET DEMO BUTTON (Desktop) */}
              {isDemo && <ResetDemoButton />}

              <button
                onClick={() => signOut({ callbackUrl: "/browse" })}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors cursor-pointer"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={(e) => handleAuthClick(e, "login")}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={(e) => handleAuthClick(e, "register")}
                className="text-sm bg-gray-900 text-white px-4 py-1.5 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-gray-600 hover:text-gray-900 cursor-pointer"
          aria-label="Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 absolute w-full left-0 shadow-lg z-50 max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-2 space-y-1">
            <Link
              href="/browse"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-3 rounded-lg text-sm text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Browse
            </Link>

            {status === "loading" ? null : session?.user ? (
              <>
                <Link
                  href="/my-rentals"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-sm text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  My Rentals
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-sm text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Dashboard
                </Link>
                <div className="flex items-center justify-between px-3 py-3 mt-1 border-t border-gray-100">
                  <span className="text-sm text-gray-500">{session.user.name}</span>
                  <NotificationBell />
                </div>
                
                {/* RESET DEMO BUTTON (Mobile) */}
                {isDemo && (
                  <div className="px-3 py-2">
                    <ResetDemoButton />
                  </div>
                )}

                <button
                  onClick={() => signOut({ callbackUrl: "/browse" })}
                  className="block w-full text-left px-3 py-3 rounded-lg text-sm text-red-600 font-medium hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 rounded-lg text-sm text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-3 mt-2 bg-gray-900 text-white rounded-lg font-medium text-center hover:bg-gray-700 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
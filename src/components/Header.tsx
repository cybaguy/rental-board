"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuthModal } from "@/context/AuthModalContext";

export function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { open } = useAuthModal();

  // On /browse, navigate to the full page. Everywhere else, open modal.
  const useModalForAuth = pathname !== "/browse";

  function handleAuthClick(e: React.MouseEvent, view: "login" | "register") {
    if (useModalForAuth) {
      e.preventDefault();
      open(view);
    }
    // Otherwise, let the Link navigate normally
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="font-bold text-gray-900 text-lg">
          Rental Board
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            href="/browse"
            className="text-sm text-gray-600 hover:text-gray-900 font-medium"
          >
            Browse
          </Link>

          {status === "loading" ? (
            <span className="text-sm text-gray-400">...</span>
          ) : session?.user ? (
            <>
              <Link
                href="/my-rentals"
                className="text-sm text-gray-600 hover:text-gray-900 font-medium"
              >
                My Rentals
              </Link>
              <Link
                href="/dashboard"
                className="text-sm text-gray-600 hover:text-gray-900 font-medium"
              >
                Dashboard
              </Link>
              <NotificationBell />
              <span className="text-sm text-gray-400 hidden sm:inline">
                {session.user.name}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/browse" })}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={(e) => handleAuthClick(e, "login")}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={(e) => handleAuthClick(e, "register")}
                className="text-sm bg-gray-900 text-white px-4 py-1.5 rounded-lg font-medium hover:bg-gray-700"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
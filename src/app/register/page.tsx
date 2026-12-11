import { Suspense } from "react";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { RegisterForm } from "@/components/RegisterForm";
import Link from "next/link";

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/browse");

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6 py-12">
      <div className="w-full max-w-[480px] bg-white rounded-2xl shadow-xl overflow-hidden p-8 sm:p-10 relative">
        <Link href="/browse" className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>
        <Suspense fallback={<p>Loading...</p>}>
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
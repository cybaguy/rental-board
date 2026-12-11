"use client";

import { useAuthModal } from "@/context/AuthModalContext";
import { AuthModal } from "@/components/AuthModal";
import { LoginForm } from "@/components/LoginForm";
import { RegisterForm } from "@/components/RegisterForm";
import { usePathname } from "next/navigation";

export function AuthModalHost() {
  const { view, close } = useAuthModal();
  const pathname = usePathname();

  // Build a callback URL based on current path
  const callbackUrl = pathname || "/browse";

  return (
    <AuthModal>
      <div className="p-8 sm:p-10">
        {view === "login" && <LoginForm onSuccess={close} />}
        {view === "register" && <RegisterForm onSuccess={close} />}
      </div>
    </AuthModal>
  );
}
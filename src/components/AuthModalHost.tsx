"use client";

import { useAuthModal } from "@/context/AuthModalContext";
import { AuthModal } from "@/components/AuthModal";
import { LoginForm } from "@/components/LoginForm";
import { RegisterForm } from "@/components/RegisterForm";

export function AuthModalHost() {
  const { view, close } = useAuthModal();

  return (
    <AuthModal>
      <div className="p-8 sm:p-10">
        {view === "login" && <LoginForm onSuccess={close} />}
        {view === "register" && <RegisterForm onSuccess={close} />}
      </div>
    </AuthModal>
  );
}
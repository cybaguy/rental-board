"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type AuthView = "login" | "register" | null;

interface AuthModalContextValue {
  view: AuthView;
  open: (view: "login" | "register") => void;
  close: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | undefined>(
  undefined
);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<AuthView>(null);

  function open(v: "login" | "register") {
    setView(v);
  }

  function close() {
    setView(null);
  }

  return (
    <AuthModalContext.Provider value={{ view, open, close }}>
      {children}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    throw new Error("useAuthModal must be used within AuthModalProvider");
  }
  return ctx;
}
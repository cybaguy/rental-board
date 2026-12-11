import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SessionProviderWrapper } from "@/components/SessionProviderWrapper";
import { Header } from "@/components/Header";
import { AuthModalProvider } from "@/context/AuthModalContext";
import { AuthModalHost } from "@/components/AuthModalHost";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rental Board",
  description: "Borrow tools from your neighbors",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SessionProviderWrapper>
          <AuthModalProvider>
            <Header />
            {children}
            <AuthModalHost />
          </AuthModalProvider>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
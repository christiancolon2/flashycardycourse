import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/ui/themes";
import { HeaderAuth } from "@/components/header-auth";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Flashy Cardy Course",
  description: "Create, study, and track your flashcard progress in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#161d29] text-white">
        <ClerkProvider
          appearance={{
            theme: dark,
          }}
        >
          <header className="flex items-center justify-between border-b border-white/8 bg-[#0d0f14] px-5 py-4 sm:px-6">
            <span className="text-sm font-semibold tracking-tight text-white">
              FlashyCardy
            </span>
            <HeaderAuth />
          </header>
          {children}
          <Toaster position="bottom-right" />
        </ClerkProvider>
      </body>
    </html>
  );
}

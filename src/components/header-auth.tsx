"use client";

import { useAuth } from "@clerk/nextjs";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AuthRedirect() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.push("/dashboard");
    }
  }, [isLoaded, isSignedIn, router]);

  return null;
}

export function HeaderAuth() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) return null;

  if (isSignedIn) {
    return <UserButton />;
  }

  return (
    <SignInButton mode="modal" forceRedirectUrl="/dashboard">
      <Button variant="ghost" size="default" className="min-h-[44px] text-muted-foreground hover:text-white">
        Sign In
      </Button>
    </SignInButton>
  );
}

export function HomeAuthActions() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <SignUpButton mode="modal" forceRedirectUrl="/dashboard">
        <Button size="lg" className="min-h-[44px] px-8">
          Get Started Free
        </Button>
      </SignUpButton>
      <SignInButton mode="modal" forceRedirectUrl="/dashboard">
        <Button
          variant="ghost"
          size="lg"
          className="min-h-[44px] border border-white/15 text-foreground hover:border-white/30 hover:text-white"
        >
          Sign In
        </Button>
      </SignInButton>
    </div>
  );
}

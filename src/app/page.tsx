import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { HomeAuthActions } from "@/components/header-auth";

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-4 text-center">
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-5xl font-bold tracking-tight">
          Welcome to{" "}
          <span className="text-blue-400">Flashy Cardy Course</span>
        </h1>
        <p className="max-w-lg text-lg text-muted-foreground">
          Master any subject with our interactive flashcard learning system.
          Create, study, and track your progress all in one place.
        </p>
      </div>

      {!userId ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 shadow-sm w-full max-w-sm">
          <h2 className="text-xl font-semibold">Get Started Today</h2>
          <p className="text-sm text-muted-foreground">
            Sign up or sign in to start creating your personalized flashcard decks.
          </p>
          <HomeAuthActions />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 shadow-sm w-full max-w-sm">
          <h2 className="text-xl font-semibold">Welcome back!</h2>
          <p className="text-sm text-muted-foreground">
            Head to your dashboard to continue studying.
          </p>
          <Link href="/dashboard" className={buttonVariants()}>
            Go to Dashboard
          </Link>
        </div>
      )}
    </main>
  );
}

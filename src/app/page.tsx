import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HomeAuthActions, AuthRedirect } from "@/components/header-auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MOCK_DECKS = [
  { name: "Spanish Vocabulary", cards: 24, progress: 68 },
  { name: "World History", cards: 40, progress: 35 },
  { name: "Biology Terms", cards: 18, progress: 91 },
];

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <main className="flex flex-col items-center">
      <AuthRedirect />

      {/* Hero */}
      <section
        aria-label="Hero"
        className="relative flex w-full min-h-[82vh] flex-col items-center justify-center overflow-hidden px-4 text-center"
      >
        {/* Radial glow — purely decorative depth layer */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/[0.07] blur-[140px]"
        />
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">FlashyCardy</h1>
        <p className="mt-4 max-w-md text-xl text-muted-foreground">
          Create flashcards, test yourself, and remember more.
        </p>
        <div className="mt-10">
          <HomeAuthActions />
        </div>
      </section>

      {/* Product Preview */}
      <section aria-label="Product preview" className="w-full max-w-4xl px-4 pb-20">
        <h2 className="mb-6 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Everything in one place
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* Deck list */}
          <Card className="border-white/8 bg-white/4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">My Decks</CardTitle>
              <CardDescription>3 active decks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {MOCK_DECKS.map((deck) => (
                <div key={deck.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">
                      {deck.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {deck.cards} cards · {deck.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${deck.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Flashcard study */}
          <Card className="border-white/8 bg-white/4">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Studying</CardTitle>
                <Badge variant="secondary">5 / 24</Badge>
              </div>
              <CardDescription>Spanish Vocabulary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-white/10 bg-black/30 px-6 py-7 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Question
                </p>
                <p className="mt-3 text-2xl font-semibold tracking-tight">
                  ¿Cómo estás?
                </p>
                <div className="my-5 border-t border-white/10" />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Answer
                </p>
                <p className="mt-3 text-lg font-medium text-primary">
                  How are you?
                </p>
              </div>
              <div
                aria-hidden="true"
                className="mt-4 flex items-center justify-center gap-3 text-xs text-muted-foreground"
              >
                <span>← Again</span>
                <span aria-hidden="true" className="text-white/20">·</span>
                <span>Good</span>
                <span aria-hidden="true" className="text-white/20">·</span>
                <span>Easy →</span>
              </div>
            </CardContent>
          </Card>

        </div>
      </section>

      {/* Features */}
      <section aria-label="Features" className="w-full max-w-4xl px-4 pb-32">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="border-white/8 bg-white/4">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Create Decks</CardTitle>
              <CardDescription className="text-sm leading-relaxed">
                Build focused decks on any topic and add cards in seconds.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-white/8 bg-white/4">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Test Yourself</CardTitle>
              <CardDescription className="text-sm leading-relaxed">
                Run through cards and mark what you know to sharpen recall.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-white/8 bg-white/4">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Track Progress</CardTitle>
              <CardDescription className="text-sm leading-relaxed">
                See completion rates across your decks at a glance.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>
    </main>
  );
}

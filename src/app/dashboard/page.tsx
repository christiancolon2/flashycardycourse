import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDecksForUser } from "@/db/queries/decks";
import { CrownIcon, LayersIcon, PlayIcon, PlusIcon } from "lucide-react";
import { CreateDeckDialog } from "@/components/create-deck-dialog";
import { DeckCardQuickActions } from "@/components/deck-card-quick-actions";

export default async function DashboardPage() {
  const { userId, has } = await auth();

  if (!userId) {
    redirect("/");
  }

  const decks = await getDecksForUser(userId);
  const isFreePlan = has({ feature: "3_deck_limit" });
  const isProPlan = has({ plan: "pro" });
  const atLimit = isFreePlan && decks.length >= 3;

  return (
    <main className="flex-1 px-5 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Decks</h1>
            <p className="mt-2 text-sm text-muted-foreground/80">
              {decks.length === 0
                ? "Create your first deck to get started."
                : `${decks.length} deck${decks.length === 1 ? "" : "s"}`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
            {isProPlan && (
              <Badge variant="outline" className="gap-1.5 border-yellow-400/40 bg-yellow-400/10 py-1 text-yellow-300">
                <CrownIcon className="h-3.5 w-3.5" />
                Pro Plan · {decks.length} deck{decks.length === 1 ? "" : "s"}
              </Badge>
            )}
            {isFreePlan && (
              <Badge variant="outline" className="gap-1.5 border-white/15 py-1 text-muted-foreground">
                <LayersIcon className="h-3.5 w-3.5" />
                {decks.length}/3 decks
              </Badge>
            )}
            <div className="h-5 w-px bg-white/10" />
            <CreateDeckDialog atLimit={atLimit} />
          </div>
        </div>

        {isFreePlan && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3.5">
            <CrownIcon className="mt-0.5 h-4 w-4 shrink-0 text-yellow-400" />
            <p className="text-sm text-muted-foreground">
              You&apos;re using {decks.length} of 3 free decks.{" "}
              <Link
                href="/pricing"
                className="font-semibold text-foreground underline-offset-4 hover:underline"
              >
                Upgrade to Pro
              </Link>{" "}
              for unlimited decks and AI flashcard generation.
            </p>
          </div>
        )}

        {decks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-20 text-center">
            <LayersIcon className="mb-4 h-10 w-10 text-muted-foreground/50" />
            <h2 className="text-lg font-semibold">No decks yet</h2>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Create a deck and start adding flashcards to study.
            </p>
            <CreateDeckDialog
              atLimit={atLimit}
              trigger={
                <Button className="mt-6" size="sm">
                  <PlusIcon className="mr-1.5 h-4 w-4" />
                  Create your first deck
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {decks.map((deck) => (
              <div key={deck.id} className="relative">
                <Card className="flex h-full cursor-pointer flex-col overflow-hidden border-white/[0.09] bg-gradient-to-b from-white/[0.055] to-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.07),0_4px_22px_rgba(0,0,0,0.4),0_1px_2px_rgba(0,0,0,0.28)] transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out hover:scale-[1.018] hover:border-white/[0.16] hover:bg-white/[0.045] hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1),0_0_0_1px_rgba(255,255,255,0.06),0_0_36px_-6px_rgba(255,255,255,0.05),0_12px_40px_rgba(0,0,0,0.52)]">
                  <Link href={`/decks/${deck.id}`} className="flex-1">
                    <CardHeader className="pr-10">
                      <CardTitle className="text-base leading-snug">
                        {deck.name}
                      </CardTitle>
                      {deck.description && (
                        <CardDescription className="line-clamp-2">
                          {deck.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                  </Link>
                  <CardFooter className="items-end justify-between gap-3 border-t border-white/[0.06] pt-3">
                    <div className="min-w-0 flex flex-col gap-1">
                      <p className="text-sm tabular-nums text-foreground/85">
                        {deck.cardCount}{" "}
                        {deck.cardCount === 1 ? "card" : "cards"}
                      </p>
                      <p className="text-[11px] leading-tight text-muted-foreground/55">
                        Updated{" "}
                        {new Date(deck.updatedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <Button
                      nativeButton={false}
                      render={<Link href={`/decks/${deck.id}`} />}
                      size="sm"
                      className="h-7 shrink-0 gap-1 px-3 text-xs"
                    >
                      <PlayIcon className="h-3 w-3" />
                      Study
                    </Button>
                  </CardFooter>
                </Card>
                <div className="absolute top-3 right-3 z-10">
                  <DeckCardQuickActions
                    deckId={deck.id}
                    deckName={deck.name}
                    description={deck.description}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {decks.length > 0 && (
          <div className="mt-14 rounded-xl border border-dashed border-white/[0.1] bg-gradient-to-b from-white/[0.025] to-transparent px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Create your next deck
              </p>
              <div className="shrink-0 sm:pl-4">
                <CreateDeckDialog atLimit={atLimit} />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

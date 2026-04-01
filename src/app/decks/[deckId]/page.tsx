import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getDeckWithCards } from "@/db/queries/decks";
import { AddCardDialog } from "@/components/add-card-dialog";
import { EditCardDialog } from "@/components/edit-card-dialog";
import { EditDeckDialog } from "@/components/edit-deck-dialog";
import { DeleteCardDialog } from "@/components/delete-card-dialog";
import { DeleteDeckDialog } from "@/components/delete-deck-dialog";
import { ArrowLeftIcon, LayersIcon, PlayIcon, Shuffle } from "lucide-react";
import { AIGenerateButton } from "@/components/ai-generate-button";

type Props = {
  params: Promise<{ deckId: string }>;
};

export default async function DeckPage({ params }: Props) {
  const { userId, has } = await auth();
  if (!userId) redirect("/");

  const hasAI = has({ feature: "ai_flashcard_generation" });

  const { deckId } = await params;
  const id = parseInt(deckId, 10);

  if (isNaN(id)) redirect("/dashboard");

  const deck = await getDeckWithCards(id, userId);

  if (!deck) redirect("/dashboard");

  const cards = deck.cards ?? [];

  const createdDate = new Date(deck.createdAt).toLocaleDateString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });

  return (
    <main className="flex-1 px-5 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Back link */}
        <Button
          variant="ghost"
          size="sm"
          className="mb-5 -ml-2 text-muted-foreground"
          render={<Link href="/dashboard" />}
          nativeButton={false}
        >
          <ArrowLeftIcon className="mr-1.5 h-4 w-4" />
          Back to Decks
        </Button>

        {/* Deck header card */}
        <Card className="mb-0">
          <CardContent className="space-y-0 pt-6 pb-6">
            {/* Row 1: title | edit & delete */}
            <div className="flex items-start justify-between gap-4">
              <h1 className="min-w-0 text-xl font-bold tracking-tight">
                {deck.name}
              </h1>
              <div className="flex shrink-0 items-center gap-1 border-l border-border/50 pl-3">
                <div className="text-muted-foreground [&_button]:shadow-none [&_button]:text-muted-foreground [&_button]:hover:text-foreground">
                  <EditDeckDialog
                    deckId={deck.id}
                    initialName={deck.name}
                    initialDescription={deck.description}
                  />
                </div>
                <div className="text-muted-foreground [&_button]:shadow-none [&_button]:border-border/60 [&_button]:text-muted-foreground [&_button]:hover:text-destructive">
                  <DeleteDeckDialog
                    deckId={deck.id}
                    deckName={deck.name}
                    redirectTo="/dashboard"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: description | metadata */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
              <div className="min-w-0 flex-1">
                {deck.description ? (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {deck.description}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                <Badge variant="secondary" className="font-normal">
                  {cards.length} {cards.length === 1 ? "card" : "cards"}
                </Badge>
                <Badge
                  variant="outline"
                  className="font-normal text-muted-foreground"
                >
                  Created {createdDate}
                </Badge>
              </div>
            </div>

            {/* Primary actions — hierarchy: primary (study) → secondary (add) → tertiary (AI) */}
            <div className="mt-6 flex flex-col gap-3 border-t border-border/50 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Button
                size="lg"
                variant="default"
                className="w-full min-h-10 font-semibold shadow-md shadow-primary/20 ring-1 ring-primary/25 sm:flex-1 sm:min-w-[12rem]"
                disabled={cards.length === 0}
                render={cards.length > 0 ? <Link href={`/decks/${deck.id}/study`} /> : undefined}
                nativeButton={cards.length === 0}
              >
                <PlayIcon className="mr-2 h-4 w-4 shrink-0" />
                Start Study Session
              </Button>
              <AddCardDialog
                deckId={deck.id}
                variant="outline"
                size="default"
                className="w-full sm:w-auto sm:shrink-0"
              />
              <AIGenerateButton
                deckId={deck.id}
                hasAI={hasAI}
                hasDescription={!!deck.description?.trim()}
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground hover:text-foreground sm:w-auto sm:shrink-0"
              />
            </div>
          </CardContent>
        </Card>

        {/* Cards — separated from deck header: divider + soft panel */}
        <section className="mt-10 border-t border-border/25 pt-8 sm:mt-12 sm:pt-10">
          <div className="rounded-xl bg-muted/25 p-4 sm:p-5 dark:bg-white/[0.025]">
            {cards.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-20 text-center">
                <LayersIcon className="mb-4 h-10 w-10 text-muted-foreground/50" />
                <h2 className="text-lg font-semibold">No cards yet</h2>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Add your first flashcard to start studying.
                </p>
                <div className="mt-6">
                  <AddCardDialog deckId={deck.id} label="Add your first card" />
                </div>
              </div>
            ) : (
              <>
                {/* Bulk actions — UI shell; shuffle reserved for later */}
                <div className="mb-4 flex flex-wrap items-center justify-end gap-2 border-b border-border/20 pb-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-xs"
                    nativeButton={false}
                    render={<Link href={`/decks/${deck.id}/study`} />}
                  >
                    <PlayIcon className="h-3.5 w-3.5" />
                    Study All
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    disabled
                    className="h-8 gap-1.5 text-xs text-muted-foreground"
                    title="Coming soon"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Shuffle
                  </Button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {cards.map((card) => (
                    <Card
                      key={card.id}
                      className="flex flex-col cursor-default transition-[transform,box-shadow,border-color] duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:border-primary/35 hover:shadow-lg hover:shadow-primary/[0.12] dark:hover:border-primary/30 [&_button]:cursor-pointer"
                    >
                      <CardContent className="flex flex-1 flex-col gap-7 p-6">
                        {/* Front — cooler tint, slightly stronger frame */}
                        <div className="rounded-lg border border-blue-500/22 bg-blue-950/45 px-4 pb-4 pt-3.5 ring-1 ring-inset ring-blue-400/10">
                          <p className="mb-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-blue-400/60">
                            Front
                          </p>
                          <p className="text-base font-medium leading-relaxed text-white">
                            {card.front}
                          </p>
                        </div>

                        {/* Back — warmer violet, softer panel vs front */}
                        <div className="rounded-lg border border-violet-500/18 bg-violet-950/32 px-4 pb-4 pt-3.5 ring-1 ring-inset ring-violet-400/8">
                          <p className="mb-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-violet-400/60">
                            Back
                          </p>
                          <p className="text-base font-normal leading-relaxed text-white/90">
                            {card.back}
                          </p>
                        </div>

                        {/* Card actions — compact row, bottom-right */}
                        <div className="mt-auto flex shrink-0 items-center justify-end gap-1.5 border-t border-border/40 pt-4">
                          <EditCardDialog
                            cardId={card.id}
                            deckId={deck.id}
                            initialFront={card.front}
                            initialBack={card.back}
                          />
                          <DeleteCardDialog cardId={card.id} deckId={deck.id} />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

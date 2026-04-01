"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  XCircleIcon,
  RotateCcwIcon,
  TrophyIcon,
  Shuffle,
  FlipHorizontal2Icon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Shared vertical padding + min height for touch on small screens; compact on sm+ */
const studyTouchPad = "min-h-11 py-2.5 sm:min-h-8 sm:py-0";

type CardRow = {
  id: number;
  front: string;
  back: string;
};

type DeckRow = {
  id: number;
  name: string;
};

type Props = {
  deck: DeckRow;
  cards: CardRow[];
};

type Result = "correct" | "incorrect";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudySession({ deck, cards: initialCards }: Props) {
  const [cards, setCards] = useState(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<(Result | null)[]>(() =>
    Array(initialCards.length).fill(null)
  );
  const [isComplete, setIsComplete] = useState(false);

  const current = cards[currentIndex];
  const progress = Math.round(((currentIndex + 1) / cards.length) * 100);
  const correctCount = useMemo(() => results.filter((r) => r === "correct").length, [results]);
  const incorrectCount = useMemo(() => results.filter((r) => r === "incorrect").length, [results]);

  const goTo = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      setIsFlipped(false);
    },
    []
  );

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) goTo(currentIndex - 1);
  }, [currentIndex, goTo]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= cards.length) {
      setIsComplete(true);
    } else {
      goTo(currentIndex + 1);
    }
  }, [currentIndex, cards.length, goTo]);

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleRate = useCallback(
    (result: Result) => {
      const updated = [...results];
      updated[currentIndex] = result;
      setResults(updated);

      if (currentIndex + 1 >= cards.length) {
        setIsComplete(true);
      } else {
        goTo(currentIndex + 1);
      }
    },
    [currentIndex, cards.length, results, goTo]
  );

  const handleShuffle = useCallback(() => {
    setCards(shuffleArray(initialCards));
    setCurrentIndex(0);
    setIsFlipped(false);
    setResults(Array(initialCards.length).fill(null));
  }, [initialCards]);

  const handleRestart = useCallback(() => {
    setCards(initialCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setResults(Array(initialCards.length).fill(null));
    setIsComplete(false);
  }, [initialCards]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLButtonElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleFlip, handlePrev, handleNext]);

  if (isComplete) {
    const ratedCount = results.filter((r) => r !== null).length;
    const score = ratedCount > 0 ? Math.round((correctCount / ratedCount) * 100) : 0;

    return (
      <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center touch-manipulation bg-gradient-to-b from-background via-muted/10 to-muted/20 px-5 py-12 pb-[max(3rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-md text-center">
          <div className="mb-8 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/15">
              <TrophyIcon className="h-10 w-10 text-primary" />
            </div>
          </div>

          <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground">
            Session Complete
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{deck.name}</p>

          <Card className="mt-8 shadow-md shadow-black/15">
            <CardContent className="px-6 pb-6 pt-6 sm:px-8">
              {ratedCount > 0 ? (
                <>
                  <p className="text-5xl font-bold tabular-nums">{score}%</p>
                  <p className="mt-1 text-sm text-muted-foreground">Overall score</p>

                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-green-950/40 border border-green-500/15 px-4 py-3">
                      <p className="text-2xl font-bold tabular-nums text-green-400">
                        {correctCount}
                      </p>
                      <p className="text-xs text-green-400/70 mt-0.5">Got it</p>
                    </div>
                    <div className="rounded-lg bg-red-950/40 border border-red-500/15 px-4 py-3">
                      <p className="text-2xl font-bold tabular-nums text-red-400">
                        {incorrectCount}
                      </p>
                      <p className="text-xs text-red-400/70 mt-0.5">Still learning</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-lg font-semibold">All {cards.length} cards reviewed</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Use Got It / Still Learning to track your progress next time.
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <div className="mt-8 flex flex-col gap-3">
            <Button className={cn("w-full", studyTouchPad)} onClick={handleRestart}>
              <RotateCcwIcon className="mr-2 h-4 w-4" />
              Study Again
            </Button>
            <Button
              variant="outline"
              className={cn("w-full", studyTouchPad)}
              render={<Link href={`/decks/${deck.id}`} />}
              nativeButton={false}
            >
              <ArrowLeftIcon className="mr-2 h-4 w-4" />
              Back to Deck
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative isolate flex min-h-[calc(100vh-4rem)] flex-col overflow-x-hidden bg-gradient-to-b from-background via-muted/10 to-muted/20 px-3 py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] touch-manipulation sm:px-6 sm:py-12 sm:pb-12">
      <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-6 rounded-xl border border-border/50 bg-muted/15 px-4 py-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] sm:gap-8 sm:rounded-2xl sm:px-8 sm:py-10">
        <section
          aria-label="Study session header"
          className="border-b border-border/50 pb-6"
        >
          <div className="flex flex-col gap-5">
            {/* Tertiary nav — distinct from title block */}
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 h-auto min-h-11 w-fit py-2 text-muted-foreground transition-colors hover:text-foreground sm:h-8 sm:min-h-0 sm:py-0"
              render={<Link href={`/decks/${deck.id}`} />}
              nativeButton={false}
            >
              <ArrowLeftIcon className="mr-1.5 h-4 w-4" />
              Back to Deck
            </Button>

            {/* Title row: deck name (primary) + shuffle (aligned to title block) */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
              <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                <h1 className="text-balance break-words text-xl font-semibold leading-[1.25] tracking-tight text-foreground sm:truncate sm:text-2xl sm:leading-tight">
                  {deck.name}
                </h1>
                {/* Secondary meta: card index + session stats */}
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <p className="text-xs font-medium tabular-nums leading-none text-muted-foreground sm:text-[0.8125rem]">
                    Card {currentIndex + 1} of {cards.length}
                  </p>
                  {(correctCount > 0 || incorrectCount > 0) && (
                    <p className="text-xs tabular-nums leading-none text-muted-foreground sm:text-[0.8125rem] sm:text-right">
                      <span className="text-green-400/95">{correctCount} correct</span>
                      <span className="text-muted-foreground/60"> · </span>
                      <span className="text-red-400/95">{incorrectCount} incorrect</span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 justify-stretch sm:justify-end sm:pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-auto min-h-11 w-full px-3 sm:h-7 sm:min-h-0 sm:w-auto"
                  onClick={handleShuffle}
                >
                  <Shuffle className="mr-1.5 h-3.5 w-3.5" />
                  Shuffle
                </Button>
              </div>
            </div>

            {/* Session progress — stacked on narrow screens so the bar stays wide enough to read */}
            <div className="mt-5 flex w-full min-w-0 flex-col gap-2 sm:mt-6 sm:flex-row sm:items-center sm:gap-3">
              <div className="min-w-0 flex-1">
                <Progress
                  value={progress}
                  className="w-full gap-0"
                  trackClassName="h-2 shadow-inner shadow-black/20"
                  indicatorClassName="bg-primary brightness-[1.08] shadow-[0_0_14px_-2px] shadow-primary/55"
                />
              </div>
              <span className="shrink-0 text-xs font-medium tabular-nums tracking-tight text-muted-foreground sm:min-w-[2.75rem] sm:text-right">
                {progress}%
              </span>
            </div>
          </div>
        </section>

        {/* Keyboard hint — tertiary; sits between chrome and card */}
        <p className="mx-auto max-w-md px-1 text-center text-xs leading-relaxed text-muted-foreground sm:max-w-lg max-sm:leading-snug">
          Use{" "}
          <kbd className="inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-md border border-border bg-muted px-1.5 font-mono text-[11px] font-medium text-foreground/90 shadow-sm ring-1 ring-inset ring-white/[0.04]">
            ←
          </kbd>{" "}
          <kbd className="inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-md border border-border bg-muted px-1.5 font-mono text-[11px] font-medium text-foreground/90 shadow-sm ring-1 ring-inset ring-white/[0.04]">
            →
          </kbd>{" "}
          to navigate
          <span className="mx-1.5 text-muted-foreground/45" aria-hidden>
            ·
          </span>
          press{" "}
          <kbd className="inline-flex h-7 min-w-[3.5rem] items-center justify-center rounded-md border border-border bg-muted px-2 font-mono text-[11px] font-medium text-foreground/90 shadow-sm ring-1 ring-inset ring-white/[0.04]">
            Space
          </kbd>{" "}
          to flip
        </p>

        {/* Flashcard — glow + ring; hover lift unchanged */}
        <div className="relative mt-1 sm:mt-0">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[42%] -z-10 h-[min(22rem,58vh)] w-[min(110%,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-[2rem] bg-primary/[0.08] blur-[3rem]"
          />
          <div className="group/card relative z-10" style={{ perspective: "1200px" }}>
            <div
              className="rounded-2xl ring-1 ring-border/30 transition-[transform,box-shadow,ring-color] duration-300 ease-out group-hover/card:-translate-y-0.5 group-hover/card:shadow-[0_14px_44px_-14px_rgba(0,0,0,0.55)] group-hover/card:ring-primary/25"
            >
              <div
                className="relative min-h-[min(18rem,52vh)] w-full cursor-pointer transition-transform duration-500 sm:min-h-[260px]"
                style={{
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
                onClick={handleFlip}
                role="button"
                aria-label={
                  isFlipped
                    ? "Card answer — click to show question"
                    : "Card question — click to reveal answer"
                }
              >
              {/* Front face */}
              <Card
                className="absolute inset-0 flex flex-col shadow-md shadow-black/20 transition-[border-color,box-shadow] duration-300 ease-out group-hover/card:border-primary/45 group-hover/card:shadow-lg"
                style={{ backfaceVisibility: "hidden" }}
              >
                <CardContent className="flex flex-1 flex-col items-center justify-center gap-6 p-5 text-center sm:gap-8 sm:p-8">
                  <div className="flex w-full max-w-lg flex-col items-center gap-2.5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-blue-400/55">
                      Front
                    </p>
                    <p className="text-pretty text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-2xl sm:leading-tight">
                      {current.front}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Click to reveal answer
                  </p>
                </CardContent>
              </Card>

              {/* Back face */}
              <Card
                className="absolute inset-0 flex flex-col shadow-md shadow-black/20 transition-[border-color,box-shadow] duration-300 ease-out group-hover/card:border-primary/45 group-hover/card:shadow-lg"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <CardContent className="flex flex-1 flex-col items-center justify-center p-5 text-center sm:p-8">
                  <div className="flex w-full max-w-lg flex-col items-center gap-2.5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-violet-400/55">
                      Back
                    </p>
                    <p className="text-pretty text-lg font-semibold leading-snug tracking-tight text-foreground sm:text-2xl sm:leading-tight">
                      {current.back}
                    </p>
                  </div>
                </CardContent>
              </Card>
              </div>
            </div>
          </div>
        </div>

        {/* Got it / Still learning — visible after flip */}
        <div
          className={`flex flex-col gap-3 transition-opacity duration-300 sm:flex-row ${
            isFlipped ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <Button
            variant="outline"
            className={cn(
              "flex-1 border-red-500/30 text-red-400 hover:bg-red-950/40 hover:text-red-300",
              studyTouchPad
            )}
            onClick={(e) => {
              e.stopPropagation();
              handleRate("incorrect");
            }}
          >
            <XCircleIcon className="mr-2 h-4 w-4" />
            Still Learning
          </Button>
          <Button
            className={cn(
              "flex-1 bg-green-600 text-white hover:bg-green-500",
              studyTouchPad
            )}
            onClick={(e) => {
              e.stopPropagation();
              handleRate("correct");
            }}
          >
            <CheckCircleIcon className="mr-2 h-4 w-4" />
            Got It
          </Button>
        </div>

        {/* Navigation: full-width touch targets on small screens; symmetric row from sm */}
        <nav
          aria-label="Card navigation"
          className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-x-3"
        >
          <Button
            variant="outline"
            className={cn(
              "w-full justify-self-stretch sm:w-auto sm:justify-self-end",
              studyTouchPad
            )}
            onClick={handlePrev}
            disabled={currentIndex === 0}
          >
            <ArrowLeftIcon className="mr-1.5 h-4 w-4" />
            Previous
          </Button>

          <Button
            variant="default"
            className={cn(
              "w-full justify-self-stretch sm:w-auto sm:justify-self-center",
              studyTouchPad
            )}
            onClick={handleFlip}
          >
            <FlipHorizontal2Icon className="mr-1.5 h-4 w-4" />
            Flip Card
          </Button>

          <Button
            variant="outline"
            className={cn(
              "w-full justify-self-stretch sm:w-auto sm:justify-self-start",
              studyTouchPad
            )}
            onClick={handleNext}
          >
            {currentIndex + 1 >= cards.length ? "Finish" : "Next"}
            <ArrowRightIcon className="ml-1.5 h-4 w-4" />
          </Button>
        </nav>
      </div>
    </main>
  );
}

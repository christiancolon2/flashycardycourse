"use client";

import { useState, useTransition } from "react";
import React from "react";
import Link from "next/link";
import { PlusIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createDeck } from "@/app/actions/decks";

type Props = {
  trigger?: React.ReactNode;
  atLimit?: boolean;
};

export function CreateDeckDialog({ trigger, atLimit = false }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setName("");
      setDescription("");
      setError(null);
    }
    setOpen(next);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Deck name is required.");
      return;
    }

    startTransition(async () => {
      try {
        await createDeck({ name: name.trim(), description: description.trim() || undefined });
        setOpen(false);
        setName("");
        setDescription("");
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  }

  if (atLimit) {
    const upgradeButton = trigger ? (
      React.cloneElement(
        trigger as React.ReactElement<{ onClick?: () => void }>,
        { onClick: () => setOpen(true) },
      )
    ) : (
      <Button size="sm" onClick={() => setOpen(true)}>
        <PlusIcon className="mr-1.5 h-4 w-4" />
        New Deck
      </Button>
    );

    return (
      <>
        {upgradeButton}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <SparklesIcon className="h-5 w-5 text-yellow-400" />
                Deck limit reached
              </DialogTitle>
              <DialogDescription>
                The free plan includes up to 3 decks. Upgrade to Pro for
                unlimited decks and AI flashcard generation.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button nativeButton={false} render={<Link href="/pricing" />}>
                Upgrade to Pro
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger != null ? (
        React.cloneElement(
          trigger as React.ReactElement<{ onClick?: () => void }>,
          { onClick: () => setOpen(true) },
        )
      ) : (
        <DialogTrigger render={<Button size="sm" />}>
          <PlusIcon className="mr-1.5 h-4 w-4" />
          New Deck
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Deck</DialogTitle>
            <DialogDescription>
              Give your deck a name and an optional description.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="deck-name">Name</Label>
              <Input
                id="deck-name"
                placeholder="e.g. Spanish Vocabulary"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deck-description">
                Description{" "}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="deck-description"
                placeholder="What is this deck about?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isPending}
                rows={3}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !name.trim()}>
              {isPending ? "Creating…" : "Create Deck"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

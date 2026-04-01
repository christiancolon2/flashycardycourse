"use client";

import { useState, useTransition } from "react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCard } from "@/app/actions/cards";
import { PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = {
  deckId: number;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  fullWidth?: boolean;
  label?: string;
  className?: string;
};

export function AddCardDialog({
  deckId,
  variant = "default",
  size = "sm",
  fullWidth = false,
  label = "Add Card",
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setFront("");
      setBack("");
      setError(null);
    }
    setOpen(next);
  }

  function handleSubmit() {
    setError(null);
    if (!front.trim()) {
      setError("Front is required.");
      return;
    }
    if (!back.trim()) {
      setError("Back is required.");
      return;
    }

    startTransition(async () => {
      try {
        await createCard({ deckId, front: front.trim(), back: back.trim() });
        setOpen(false);
        setFront("");
        setBack("");
        toast.success("Card created successfully!");
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            variant={variant}
            size={size}
            className={cn(fullWidth && "w-full", className)}
          />
        }
      >
        <PlusIcon className="mr-1.5 h-4 w-4" />
        {label}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Card</DialogTitle>
          <DialogDescription>
            Create a new flashcard for this deck. Add content for both the front
            and back of the card.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="card-front">Front</Label>
            <Textarea
              id="card-front"
              placeholder="Enter the question or prompt…"
              className="min-h-24 resize-none"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="card-back">Back</Label>
            <Textarea
              id="card-back"
              placeholder="Enter the answer or explanation…"
              className="min-h-24 resize-none"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              disabled={isPending}
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Creating…" : "Create Card"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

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
import { updateCard } from "@/app/actions/cards";
import { PencilIcon } from "lucide-react";
import { toast } from "sonner";

type Props = {
  cardId: number;
  deckId: number;
  initialFront: string;
  initialBack: string;
};

export function EditCardDialog({
  cardId,
  deckId,
  initialFront,
  initialBack,
}: Props) {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState(initialFront);
  const [back, setBack] = useState(initialBack);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpenChange(next: boolean) {
    if (!next) {
      setFront(initialFront);
      setBack(initialBack);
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
        await updateCard({
          cardId,
          deckId,
          front: front.trim(),
          back: back.trim(),
        });
        setOpen(false);
        toast.success("Card updated successfully!");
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
            variant="ghost"
            size="xs"
            className="h-7 gap-1 px-2 font-normal text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          />
        }
      >
        <PencilIcon className="h-3 w-3 shrink-0" />
        <span className="text-xs">Edit</span>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Card</DialogTitle>
          <DialogDescription>
            Update the front and back of this flashcard.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-card-front">Front</Label>
            <Textarea
              id="edit-card-front"
              placeholder="Enter the question or prompt…"
              className="min-h-24 resize-none"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              disabled={isPending}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-card-back">Back</Label>
            <Textarea
              id="edit-card-back"
              placeholder="Enter the answer or explanation…"
              className="min-h-24 resize-none"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              disabled={isPending}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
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
            {isPending ? "Saving…" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

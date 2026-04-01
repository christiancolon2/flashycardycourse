"use client";

import { useState } from "react";
import { MoreVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditDeckDialog } from "@/components/edit-deck-dialog";
import { DeleteDeckDialog } from "@/components/delete-deck-dialog";

type Props = {
  deckId: number;
  deckName: string;
  description?: string | null;
};

export function DeckCardQuickActions({ deckId, deckName, description }: Props) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground/70 hover:bg-white/[0.06] hover:text-foreground"
              onClick={(e) => e.stopPropagation()}
            />
          }
        >
          <MoreVerticalIcon className="h-4 w-4" />
          <span className="sr-only">Deck actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={6} className="min-w-[9.5rem]">
          <DropdownMenuItem
            onClick={() => {
              setEditOpen(true);
            }}
          >
            <PencilIcon className="h-3.5 w-3.5" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              setDeleteOpen(true);
            }}
          >
            <Trash2Icon className="h-3.5 w-3.5" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditDeckDialog
        deckId={deckId}
        initialName={deckName}
        initialDescription={description}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteDeckDialog
        deckId={deckId}
        deckName={deckName}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}

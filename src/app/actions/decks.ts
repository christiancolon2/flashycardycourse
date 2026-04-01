"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deleteDeckById, getDecksForUser, insertDeck, updateDeckById } from "@/db/queries/decks";

const createDeckSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  description: z.string().max(1000).optional(),
});

type CreateDeckInput = z.infer<typeof createDeckSchema>;

export async function createDeck(data: CreateDeckInput) {
  const { userId, has } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const validated = createDeckSchema.parse(data);

  if (has({ feature: "3_deck_limit" })) {
    const existingDecks = await getDecksForUser(userId);
    if (existingDecks.length >= 3) {
      throw new Error("DECK_LIMIT_REACHED");
    }
  }

  const deck = await insertDeck({
    userId,
    name: validated.name,
    description: validated.description ?? null,
  });

  revalidatePath("/dashboard");

  return deck;
}

const updateDeckSchema = z.object({
  deckId: z.number().int().positive(),
  name: z.string().min(1, "Name is required").max(255),
  description: z.string().max(1000).optional(),
});

type UpdateDeckInput = z.infer<typeof updateDeckSchema>;

export async function updateDeck(data: UpdateDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const validated = updateDeckSchema.parse(data);

  const deck = await updateDeckById(validated.deckId, userId, {
    name: validated.name,
    description: validated.description ?? null,
  });

  if (!deck) throw new Error("Deck not found");

  revalidatePath(`/decks/${validated.deckId}`);

  return deck;
}

const deleteDeckSchema = z.object({
  deckId: z.number().int().positive(),
});

type DeleteDeckInput = z.infer<typeof deleteDeckSchema>;

export async function deleteDeck(data: DeleteDeckInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const { deckId } = deleteDeckSchema.parse(data);

  const deck = await deleteDeckById(deckId, userId);

  if (!deck) throw new Error("Deck not found");

  revalidatePath("/dashboard");

  return deck;
}

"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { getDeckWithCards } from "@/db/queries/decks";
import { insertCard, insertCards, updateCardById, deleteCardById } from "@/db/queries/cards";

const createCardSchema = z.object({
  deckId: z.number().int().positive(),
  front: z.string().min(1, "Front is required").max(1000),
  back: z.string().min(1, "Back is required").max(1000),
});

type CreateCardInput = z.infer<typeof createCardSchema>;

export async function createCard(data: CreateCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const validated = createCardSchema.parse(data);

  // Verify the deck belongs to this user before inserting
  const deck = await getDeckWithCards(validated.deckId, userId);
  if (!deck) throw new Error("Deck not found");

  const card = await insertCard({
    deckId: validated.deckId,
    front: validated.front,
    back: validated.back,
  });

  revalidatePath(`/decks/${validated.deckId}`);

  return card;
}

const updateCardSchema = z.object({
  cardId: z.number().int().positive(),
  deckId: z.number().int().positive(),
  front: z.string().min(1, "Front is required").max(1000),
  back: z.string().min(1, "Back is required").max(1000),
});

type UpdateCardInput = z.infer<typeof updateCardSchema>;

export async function updateCard(data: UpdateCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const validated = updateCardSchema.parse(data);

  // Verify the deck belongs to this user before updating
  const deck = await getDeckWithCards(validated.deckId, userId);
  if (!deck) throw new Error("Deck not found");

  const card = await updateCardById(validated.cardId, {
    front: validated.front,
    back: validated.back,
  });

  revalidatePath(`/decks/${validated.deckId}`);

  return card;
}

const deleteCardSchema = z.object({
  cardId: z.number().int().positive(),
  deckId: z.number().int().positive(),
});

type DeleteCardInput = z.infer<typeof deleteCardSchema>;

export async function deleteCard(data: DeleteCardInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const validated = deleteCardSchema.parse(data);

  const deck = await getDeckWithCards(validated.deckId, userId);
  if (!deck) throw new Error("Deck not found");

  const card = await deleteCardById(validated.cardId);

  revalidatePath(`/decks/${validated.deckId}`);

  return card;
}

const generateAICardsSchema = z.object({
  deckId: z.number().int().positive(),
});

type GenerateAICardsInput = z.infer<typeof generateAICardsSchema>;

const generatedCardsSchema = z.object({
  cards: z.array(
    z.object({
      front: z.string(),
      back: z.string(),
    })
  ),
});

export async function generateAICards(data: GenerateAICardsInput) {
  const { userId, has } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (!has({ feature: "ai_flashcard_generation" }))
    throw new Error("Pro feature");

  const validated = generateAICardsSchema.parse(data);

  const deck = await getDeckWithCards(validated.deckId, userId);
  if (!deck) throw new Error("Deck not found");

  const prompt = [
    `Generate exactly 20 educational flashcards for a deck titled "${deck.name}".`,
    deck.description
      ? `The deck is described as: "${deck.description}".`
      : "",
    "Each card must have a concise question or term on the front and a clear, accurate answer or definition on the back.",
    "Cover a broad range of key concepts related to the topic.",
  ]
    .filter(Boolean)
    .join(" ");

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: generatedCardsSchema,
    prompt,
  });

  const cards = await insertCards(
    object.cards.map((c) => ({ deckId: validated.deckId, ...c }))
  );

  revalidatePath(`/decks/${validated.deckId}`);

  return cards;
}

import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { cardsTable, decksTable } from "@/db/schema";

export type InsertDeckInput = Pick<
  typeof decksTable.$inferInsert,
  "userId" | "name" | "description"
>;

export async function getDecksForUser(userId: string) {
  const rows = await db
    .select({
      id: decksTable.id,
      userId: decksTable.userId,
      name: decksTable.name,
      description: decksTable.description,
      createdAt: decksTable.createdAt,
      updatedAt: decksTable.updatedAt,
      cardCount: count(cardsTable.id),
    })
    .from(decksTable)
    .leftJoin(cardsTable, eq(cardsTable.deckId, decksTable.id))
    .where(eq(decksTable.userId, userId))
    .groupBy(
      decksTable.id,
      decksTable.userId,
      decksTable.name,
      decksTable.description,
      decksTable.createdAt,
      decksTable.updatedAt,
    )
    .orderBy(desc(decksTable.updatedAt));

  return rows.map((row) => ({
    ...row,
    cardCount: Number(row.cardCount),
  }));
}

export async function getDeckWithCards(deckId: number, userId: string) {
  return db.query.decksTable.findFirst({
    where: and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)),
    with: {
      cards: {
        orderBy: desc(cardsTable.updatedAt),
      },
    },
  });
}

export async function insertDeck(data: InsertDeckInput) {
  const [deck] = await db.insert(decksTable).values(data).returning();

  return deck;
}

export async function updateDeckNameById(id: number, name: string) {
  const [deck] = await db
    .update(decksTable)
    .set({ name, updatedAt: new Date() })
    .where(eq(decksTable.id, id))
    .returning();

  return deck;
}

export type UpdateDeckInput = {
  name: string;
  description?: string | null;
};

export async function updateDeckById(
  id: number,
  userId: string,
  data: UpdateDeckInput,
) {
  const [deck] = await db
    .update(decksTable)
    .set({ name: data.name, description: data.description, updatedAt: new Date() })
    .where(and(eq(decksTable.id, id), eq(decksTable.userId, userId)))
    .returning();

  return deck;
}

export async function deleteDeckById(id: number, userId: string) {
  await db.delete(cardsTable).where(eq(cardsTable.deckId, id));

  const [deck] = await db
    .delete(decksTable)
    .where(and(eq(decksTable.id, id), eq(decksTable.userId, userId)))
    .returning();

  return deck;
}

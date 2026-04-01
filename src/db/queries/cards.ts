import { eq } from "drizzle-orm";

import { db } from "@/db";
import { cardsTable } from "@/db/schema";

export type InsertCardInput = Pick<
  typeof cardsTable.$inferInsert,
  "deckId" | "front" | "back"
>;

export async function insertCard(data: InsertCardInput) {
  const [card] = await db.insert(cardsTable).values(data).returning();

  return card;
}

export async function updateCardById(
  id: number,
  data: Partial<Pick<typeof cardsTable.$inferInsert, "front" | "back">>
) {
  const [card] = await db
    .update(cardsTable)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(cardsTable.id, id))
    .returning();

  return card;
}

export async function insertCards(data: InsertCardInput[]) {
  return db.insert(cardsTable).values(data).returning();
}

export async function deleteCardById(id: number) {
  const [card] = await db
    .delete(cardsTable)
    .where(eq(cardsTable.id, id))
    .returning();

  return card;
}

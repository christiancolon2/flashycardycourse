import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getDeckWithCards } from "@/db/queries/decks";
import { StudySession } from "@/components/study-session";

type Props = {
  params: Promise<{ deckId: string }>;
};

export default async function StudyPage({ params }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const { deckId } = await params;
  const id = parseInt(deckId, 10);

  if (isNaN(id)) redirect("/dashboard");

  const deck = await getDeckWithCards(id, userId);

  if (!deck) redirect("/dashboard");

  const cards = deck.cards ?? [];

  if (cards.length === 0) redirect(`/decks/${id}`);

  return <StudySession deck={deck} cards={cards} />;
}

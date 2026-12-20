import type { AnkiCard, AnkiDeckMeta } from "../types/anki";

export const DICTIONARY_DECK_ID = "dictionary";

export const BUILTIN_ANKI_DECKS: AnkiDeckMeta[] = [
  {
    id: DICTIONARY_DECK_ID,
    name: "Dictionary",
    description:
      "Your personal Japanese vocabulary deck — words added from Dokkai & Choukai automatically appear here.",
    newPerDay: 20,
    reviewsPerDay: 200,
  },
];

export function getBuiltInCardsByDeck(_deckId: string): AnkiCard[] {
  return [];
}

export function getAllBuiltInAnkiCards(): AnkiCard[] {
  return [];
}

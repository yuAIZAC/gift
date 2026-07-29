import "server-only";
import { Gift, GiftInput } from "@/types/gift";
import { getAllGifts, setAllGifts } from "@/lib/server-store";

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listGifts(): Promise<Gift[]> {
  return getAllGifts();
}

export async function createGift(input: GiftInput): Promise<Gift> {
  const now = new Date().toISOString();
  const gift: Gift = {
    ...input,
    id: makeId(),
    createdAt: now,
    updatedAt: now,
  };
  const gifts = await getAllGifts();
  await setAllGifts([gift, ...gifts]);
  return gift;
}

export async function updateGift(
  id: string,
  input: Partial<GiftInput>
): Promise<Gift | null> {
  const gifts = await getAllGifts();
  const idx = gifts.findIndex((g) => g.id === id);
  if (idx === -1) return null;
  const updated: Gift = {
    ...gifts[idx],
    ...input,
    id,
    updatedAt: new Date().toISOString(),
  };
  const next = gifts.slice();
  next[idx] = updated;
  await setAllGifts(next);
  return updated;
}

export async function deleteGift(id: string): Promise<void> {
  const gifts = await getAllGifts();
  await setAllGifts(gifts.filter((g) => g.id !== id));
}

export async function replaceAllGifts(gifts: Gift[]): Promise<number> {
  await setAllGifts(gifts);
  return gifts.length;
}

import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { Gift } from "@/types/gift";

const KV_KEY = "line-gift-manager:gifts";
const DATA_FILE = path.join(process.cwd(), ".data", "gifts.json");

function hasKv(): boolean {
  return Boolean(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
  );
}

async function readLocalFile(): Promise<Gift[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalFile(gifts: Gift[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(gifts, null, 2));
}

export async function getAllGifts(): Promise<Gift[]> {
  if (hasKv()) {
    const { kv } = await import("@vercel/kv");
    const data = await kv.get<Gift[]>(KV_KEY);
    return data ?? [];
  }
  return readLocalFile();
}

export async function setAllGifts(gifts: Gift[]): Promise<void> {
  if (hasKv()) {
    const { kv } = await import("@vercel/kv");
    await kv.set(KV_KEY, gifts);
    return;
  }
  await writeLocalFile(gifts);
}

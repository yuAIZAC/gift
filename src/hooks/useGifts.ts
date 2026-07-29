"use client";

import { useCallback, useEffect, useState } from "react";
import { Gift, GiftInput } from "@/types/gift";

export function useGifts() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch("/api/gifts");
      const data = (await res.json()) as Gift[];
      if (!ignore) {
        setGifts(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const add = useCallback(async (input: GiftInput) => {
    const res = await fetch("/api/gifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const gift = (await res.json()) as Gift;
    setGifts((prev) => [gift, ...prev]);
    return gift;
  }, []);

  const update = useCallback(async (id: string, input: Partial<GiftInput>) => {
    const res = await fetch(`/api/gifts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const gift = (await res.json()) as Gift;
    setGifts((prev) => prev.map((g) => (g.id === id ? gift : g)));
    return gift;
  }, []);

  const remove = useCallback(async (id: string) => {
    await fetch(`/api/gifts/${id}`, { method: "DELETE" });
    setGifts((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const replaceAll = useCallback(async (json: string) => {
    const parsed = JSON.parse(json);
    const res = await fetch("/api/gifts/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });
    const data = (await res.json()) as { gifts: Gift[] };
    setGifts(data.gifts);
    return data.gifts.length;
  }, []);

  return { gifts, loading, add, update, remove, replaceAll };
}

"use client";

import { use, useEffect, useState } from "react";
import { Gift } from "@/types/gift";
import { formatDateJa } from "@/lib/date";

type Status = "loading" | "ready" | "updating" | "done" | "error";

export default function QuickUpdatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [gift, setGift] = useState<Gift | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/gifts")
      .then((res) => res.json())
      .then((gifts: Gift[]) => {
        if (cancelled) return;
        const found = gifts.find((g) => g.id === id) ?? null;
        setGift(found);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setErrorMessage("ギフト情報の取得に失敗しました");
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleMarkUsed() {
    setStatus("updating");
    try {
      const res = await fetch(`/api/gifts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "used" }),
      });
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as Gift;
      setGift(updated);
      setStatus("done");
    } catch {
      setErrorMessage("更新に失敗しました。時間をおいて再度お試しください");
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center gap-4 px-6 text-center">
      {status === "loading" && (
        <p className="text-neutral-500">読み込み中…</p>
      )}

      {status !== "loading" && !gift && (
        <p className="text-neutral-500">対象のギフトが見つかりませんでした</p>
      )}

      {gift && (
        <>
          {gift.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={gift.imageUrl}
              alt=""
              className="h-24 w-24 rounded-xl object-cover"
            />
          )}
          <h1 className="text-lg font-bold">{gift.title}</h1>
          <p className="text-sm text-neutral-500">
            期限: {formatDateJa(gift.expiryDate)}
          </p>

          {gift.status === "used" && status !== "updating" ? (
            <p className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              このギフトは使用済みです
            </p>
          ) : (
            <button
              onClick={handleMarkUsed}
              disabled={status === "updating"}
              className="rounded-full bg-green-600 px-6 py-3 text-base font-semibold text-white disabled:opacity-50"
            >
              {status === "updating" ? "更新中…" : "使いました ✅"}
            </button>
          )}

          {status === "error" && errorMessage && (
            <p className="text-sm text-red-500">{errorMessage}</p>
          )}
        </>
      )}
    </div>
  );
}

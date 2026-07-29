"use client";

import { FormEvent, useState } from "react";
import { Gift, GiftDirection, GiftInput, GiftStatus } from "@/types/gift";

const inputClass =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 dark:border-neutral-700 dark:bg-neutral-800";
const labelClass = "mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300";

export default function GiftForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Gift;
  onSubmit: (input: GiftInput) => void;
  onCancel: () => void;
}) {
  const [direction, setDirection] = useState<GiftDirection>(
    initial?.direction ?? "received"
  );
  const [url, setUrl] = useState(initial?.url ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [amount, setAmount] = useState(
    initial?.amount !== undefined ? String(initial.amount) : ""
  );
  const [partnerName, setPartnerName] = useState(initial?.partnerName ?? "");
  const [expiryDate, setExpiryDate] = useState(initial?.expiryDate ?? "");
  const [status, setStatus] = useState<GiftStatus>(initial?.status ?? "unused");
  const [memo, setMemo] = useState(initial?.memo ?? "");

  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  async function handleFetchOgp() {
    if (!url.trim()) return;
    setFetching(true);
    setFetchError(null);
    try {
      const res = await fetch(`/api/ogp?url=${encodeURIComponent(url.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setFetchError(data.error ?? "取得に失敗しました");
        return;
      }
      if (data.title && !title) setTitle(data.title);
      if (data.imageUrl && !imageUrl) setImageUrl(data.imageUrl);
      if (!data.title && !data.imageUrl) {
        setFetchError(
          "タイトル・画像が取得できませんでした。手入力してください"
        );
      }
    } catch {
      setFetchError("取得に失敗しました。手入力してください");
    } finally {
      setFetching(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !partnerName.trim()) return;
    onSubmit({
      direction,
      title: title.trim(),
      imageUrl: imageUrl.trim() || undefined,
      url: url.trim() || undefined,
      amount: amount ? Number(amount) : undefined,
      partnerName: partnerName.trim(),
      expiryDate: expiryDate || undefined,
      status,
      memo: memo.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>種類</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDirection("received")}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
              direction === "received"
                ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-950"
                : "border-neutral-300 text-neutral-600 dark:border-neutral-700"
            }`}
          >
            もらった
          </button>
          <button
            type="button"
            onClick={() => setDirection("sent")}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
              direction === "sent"
                ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950"
                : "border-neutral-300 text-neutral-600 dark:border-neutral-700"
            }`}
          >
            贈った
          </button>
        </div>
      </div>

      <div>
        <label className={labelClass}>LINEギフトのURL</label>
        <div className="flex gap-2">
          <input
            type="url"
            className={inputClass}
            placeholder="https://gift.line.me/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button
            type="button"
            onClick={handleFetchOgp}
            disabled={fetching || !url.trim()}
            className="shrink-0 rounded-lg bg-neutral-800 px-3 py-2 text-sm font-medium text-white disabled:opacity-40 dark:bg-neutral-100 dark:text-neutral-900"
          >
            {fetching ? "取得中…" : "情報取得"}
          </button>
        </div>
        {fetchError && (
          <p className="mt-1 text-xs text-amber-600">{fetchError}</p>
        )}
      </div>

      <div className="flex gap-3">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt=""
            className="h-16 w-16 shrink-0 rounded-lg object-cover"
          />
        )}
        <div className="flex-1">
          <label className={labelClass}>ギフト名</label>
          <input
            type="text"
            className={inputClass}
            placeholder="例: スターバックス ドリンクチケット"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>
            {direction === "received" ? "贈り主" : "贈った相手"}
          </label>
          <input
            type="text"
            className={inputClass}
            placeholder="名前"
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass}>金額 (円)</label>
          <input
            type="number"
            min="0"
            className={inputClass}
            placeholder="任意"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>有効期限</label>
          <input
            type="date"
            className={inputClass}
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>状態</label>
          <select
            className={inputClass}
            value={status}
            onChange={(e) => setStatus(e.target.value as GiftStatus)}
          >
            <option value="unused">未使用</option>
            <option value="used">使用済み</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>メモ</label>
        <textarea
          className={inputClass}
          rows={2}
          placeholder="任意"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
        >
          保存
        </button>
      </div>
    </form>
  );
}

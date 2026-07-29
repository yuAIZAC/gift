"use client";

import { Gift } from "@/types/gift";
import { expiryUrgency, formatDateJa } from "@/lib/date";

const urgencyStyle: Record<string, string> = {
  expired: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  soon: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  ok: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  none: "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
};

const urgencyLabel: Record<string, string> = {
  expired: "期限切れ",
  soon: "まもなく期限",
  ok: "",
  none: "",
};

export default function GiftCard({
  gift,
  onEdit,
  onDelete,
  onToggleStatus,
}: {
  gift: Gift;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}) {
  const urgency = expiryUrgency(gift.expiryDate);

  return (
    <div className="flex gap-3 rounded-xl border border-neutral-200 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      {gift.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={gift.imageUrl}
          alt=""
          className="h-16 w-16 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-2xl dark:bg-neutral-800">
          🎁
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate font-semibold">{gift.title}</p>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              gift.direction === "received"
                ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
            }`}
          >
            {gift.direction === "received" ? "もらった" : "贈った"}
          </span>
        </div>

        <p className="mt-0.5 truncate text-sm text-neutral-500 dark:text-neutral-400">
          {gift.direction === "received" ? "from " : "to "}
          {gift.partnerName}
          {gift.amount !== undefined && ` ・ ¥${gift.amount.toLocaleString()}`}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            期限: {formatDateJa(gift.expiryDate)}
          </span>
          {urgencyLabel[urgency] && (
            <span className={`rounded-full px-2 py-0.5 font-medium ${urgencyStyle[urgency]}`}>
              {urgencyLabel[urgency]}
            </span>
          )}
          <button
            onClick={onToggleStatus}
            className={`rounded-full px-2 py-0.5 font-medium ${
              gift.status === "used"
                ? "bg-neutral-200 text-neutral-500 dark:bg-neutral-700 dark:text-neutral-400"
                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
            }`}
            title="クリックで状態を切り替え"
          >
            {gift.status === "used" ? "使用済み" : "未使用"}
          </button>
        </div>

        {gift.memo && (
          <p className="mt-2 whitespace-pre-wrap text-xs text-neutral-500 dark:text-neutral-400">
            {gift.memo}
          </p>
        )}

        <div className="mt-2 flex gap-3 text-xs">
          {gift.url && (
            <a
              href={gift.url}
              target="_blank"
              rel="noreferrer noopener"
              className="text-blue-600 hover:underline dark:text-blue-400"
            >
              リンクを開く
            </a>
          )}
          <button onClick={onEdit} className="text-neutral-500 hover:underline">
            編集
          </button>
          <button
            onClick={onDelete}
            className="text-red-500 hover:underline"
          >
            削除
          </button>
        </div>
      </div>
    </div>
  );
}

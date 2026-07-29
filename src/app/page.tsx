"use client";

import { useMemo, useRef, useState } from "react";
import { useGifts } from "@/hooks/useGifts";
import { Gift, GiftDirection, GiftInput } from "@/types/gift";
import { daysUntil } from "@/lib/date";
import Modal from "@/components/Modal";
import GiftForm from "@/components/GiftForm";
import GiftCard from "@/components/GiftCard";

type Tab = "all" | GiftDirection;
type StatusFilter = "all" | "unused" | "used";

export default function Home() {
  const { gifts, add, update, remove, replaceAll } = useGifts();
  const [tab, setTab] = useState<Tab>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Gift | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return gifts
      .filter((g) => tab === "all" || g.direction === tab)
      .filter((g) => statusFilter === "all" || g.status === statusFilter)
      .sort((a, b) => {
        const da = a.expiryDate ? daysUntil(a.expiryDate) : Infinity;
        const db = b.expiryDate ? daysUntil(b.expiryDate) : Infinity;
        return da - db;
      });
  }, [gifts, tab, statusFilter]);

  const expiringSoonCount = useMemo(
    () =>
      gifts.filter(
        (g) =>
          g.status === "unused" &&
          g.expiryDate &&
          daysUntil(g.expiryDate) >= 0 &&
          daysUntil(g.expiryDate) <= 7
      ).length,
    [gifts]
  );

  function handleSubmit(input: GiftInput) {
    if (editing) {
      update(editing.id, input);
    } else {
      add(input);
    }
    setShowForm(false);
    setEditing(null);
  }

  function handleExport() {
    const data = JSON.stringify(gifts, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `line-gifts-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const count = replaceAll(String(reader.result));
        alert(`${count}件のギフトを読み込みました`);
      } catch {
        alert("読み込みに失敗しました。ファイル形式を確認してください");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 pb-24 pt-6">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">🎁 LINEギフト管理</h1>
          {expiringSoonCount > 0 && (
            <p className="mt-1 text-xs font-medium text-amber-600">
              まもなく期限のギフトが{expiringSoonCount}件あります
            </p>
          )}
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={handleExport}
            className="rounded-lg border border-neutral-300 px-2.5 py-1.5 font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
          >
            書き出し
          </button>
          <button
            onClick={handleImportClick}
            className="rounded-lg border border-neutral-300 px-2.5 py-1.5 font-medium text-neutral-600 dark:border-neutral-700 dark:text-neutral-300"
          >
            読み込み
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
      </header>

      <div className="mb-4 flex gap-2">
        {(
          [
            ["all", "すべて"],
            ["received", "もらった"],
            ["sent", "贈った"],
          ] as [Tab, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              tab === value
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            }`}
          >
            {label}
          </button>
        ))}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="ml-auto rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-800"
        >
          <option value="all">すべての状態</option>
          <option value="unused">未使用</option>
          <option value="used">使用済み</option>
        </select>
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-center text-sm text-neutral-400">
          まだギフトが登録されていません。右下の＋から追加できます
        </p>
      )}

      <div className="space-y-3">
        {filtered.map((gift) => (
          <GiftCard
            key={gift.id}
            gift={gift}
            onEdit={() => {
              setEditing(gift);
              setShowForm(true);
            }}
            onDelete={() => {
              if (confirm(`「${gift.title}」を削除しますか？`)) {
                remove(gift.id);
              }
            }}
            onToggleStatus={() =>
              update(gift.id, {
                ...gift,
                status: gift.status === "used" ? "unused" : "used",
              })
            }
          />
        ))}
      </div>

      <button
        onClick={() => {
          setEditing(null);
          setShowForm(true);
        }}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-2xl text-white shadow-lg hover:bg-green-700"
        aria-label="ギフトを追加"
      >
        ＋
      </button>

      {showForm && (
        <Modal
          title={editing ? "ギフトを編集" : "ギフトを追加"}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
        >
          <GiftForm
            initial={editing ?? undefined}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function daysUntil(dateISO: string): number {
  const today = new Date(todayISO() + "T00:00:00");
  const target = new Date(dateISO + "T00:00:00");
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDateJa(dateISO?: string): string {
  if (!dateISO) return "期限なし";
  const d = new Date(dateISO + "T00:00:00");
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

export type ExpiryUrgency = "expired" | "soon" | "ok" | "none";

export function expiryUrgency(dateISO?: string): ExpiryUrgency {
  if (!dateISO) return "none";
  const days = daysUntil(dateISO);
  if (days < 0) return "expired";
  if (days <= 7) return "soon";
  return "ok";
}

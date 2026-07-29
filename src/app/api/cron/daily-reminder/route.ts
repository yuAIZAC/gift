import { NextRequest, NextResponse } from "next/server";
import { listGifts } from "@/lib/gift-repo";
import { daysUntil } from "@/lib/date";
import { broadcastLineMessage } from "@/lib/line";

export const maxDuration = 30;

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // no secret configured yet (local/dev use)
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const gifts = await listGifts();
  const targets = gifts
    .filter((g) => g.status === "unused" && g.expiryDate)
    .filter((g) => daysUntil(g.expiryDate!) <= 7)
    .sort((a, b) => daysUntil(a.expiryDate!) - daysUntil(b.expiryDate!));

  if (targets.length === 0) {
    return NextResponse.json({ sent: false, count: 0 });
  }

  const origin =
    process.env.APP_URL ??
    (req.headers.get("host")
      ? `https://${req.headers.get("host")}`
      : "http://localhost:3000");

  const lines = targets.slice(0, 10).map((g) => {
    const days = daysUntil(g.expiryDate!);
    const label =
      days < 0 ? "期限切れ" : days === 0 ? "本日まで" : `あと${days}日`;
    return `・${g.title}(${label})\n${origin}/quick-update/${g.id}`;
  });

  const text = [
    "おはようございます🎁",
    `期限が近い/切れている未使用ギフトが${targets.length}件あります。`,
    "",
    ...lines,
    "",
    "使ったらリンクから「使用済み」に更新できます。",
  ].join("\n");

  await broadcastLineMessage([{ type: "text", text }]);

  return NextResponse.json({ sent: true, count: targets.length });
}

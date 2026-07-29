import { NextRequest, NextResponse } from "next/server";
import { GiftInput } from "@/types/gift";
import { deleteGift, updateGift } from "@/lib/gift-repo";

export async function PATCH(
  req: NextRequest,
  ctx: RouteContext<"/api/gifts/[id]">
) {
  const { id } = await ctx.params;
  const input = (await req.json()) as Partial<GiftInput>;
  const gift = await updateGift(id, input);
  if (!gift) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json(gift);
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/gifts/[id]">
) {
  const { id } = await ctx.params;
  await deleteGift(id);
  return NextResponse.json({ ok: true });
}

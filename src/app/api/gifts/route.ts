import { NextRequest, NextResponse } from "next/server";
import { GiftInput } from "@/types/gift";
import { createGift, listGifts } from "@/lib/gift-repo";

export async function GET() {
  const gifts = await listGifts();
  return NextResponse.json(gifts);
}

export async function POST(req: NextRequest) {
  const input = (await req.json()) as GiftInput;
  if (!input?.title || !input?.partnerName || !input?.direction) {
    return NextResponse.json({ error: "invalid input" }, { status: 400 });
  }
  const gift = await createGift(input);
  return NextResponse.json(gift, { status: 201 });
}

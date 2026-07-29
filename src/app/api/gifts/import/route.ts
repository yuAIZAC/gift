import { NextRequest, NextResponse } from "next/server";
import { Gift } from "@/types/gift";
import { replaceAllGifts } from "@/lib/gift-repo";

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "invalid input" }, { status: 400 });
  }
  await replaceAllGifts(body as Gift[]);
  return NextResponse.json({ gifts: body as Gift[] });
}

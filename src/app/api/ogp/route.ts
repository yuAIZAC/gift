import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }

  try {
    const res = await fetch(parsed.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; LineGiftManagerBot/1.0; +https://example.com)",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `ページを取得できませんでした (status ${res.status})` },
        { status: 502 }
      );
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    const pick = (selectors: string[]): string | undefined => {
      for (const sel of selectors) {
        const val = $(sel).attr("content");
        if (val) return val;
      }
      return undefined;
    };

    const title =
      pick(['meta[property="og:title"]', 'meta[name="twitter:title"]']) ||
      $("title").text() ||
      undefined;
    const image = pick([
      'meta[property="og:image"]',
      'meta[name="twitter:image"]',
    ]);
    const description = pick([
      'meta[property="og:description"]',
      'meta[name="twitter:description"]',
      'meta[name="description"]',
    ]);

    return NextResponse.json({
      title: title?.trim(),
      imageUrl: image?.trim(),
      description: description?.trim(),
    });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "TimeoutError"
        ? "取得がタイムアウトしました"
        : "ページの取得に失敗しました";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

import { NextResponse } from "next/server";
import { sanitizeQuery, withTimeout } from "@/lib/guard";

const thumbCache = new Map<string, { url: string; expiresAt: number }>();

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = sanitizeQuery(searchParams.get("q"), 60);
  if (!q) return NextResponse.json({ imageUrl: "" });

  const cached = thumbCache.get(q);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ imageUrl: cached.url });
  }

  const id = process.env.NAVER_CLIENT_ID;
  const secret = process.env.NAVER_CLIENT_SECRET;
  if (!id || !secret) return NextResponse.json({ imageUrl: "" });

  const headers = {
    "X-NCP-APIGW-API-KEY-ID": id,
    "X-NCP-APIGW-API-KEY": secret,
  };

  try {
    const apiUrl = `https://naverapihub.apigw.ntruss.com/search/v1/image?query=${encodeURIComponent(q)}&display=1&sort=sim&format=json`;
    const res = await withTimeout(fetch(apiUrl, { headers }), 2500, "thumb");
    if (!res.ok) return NextResponse.json({ imageUrl: "" });
    const json = await res.json();
    const first = Array.isArray(json?.items) ? json.items[0] : null;
    const img = String(first?.thumbnail || first?.link || "");
    if (img.startsWith("http")) {
      thumbCache.set(q, { url: img, expiresAt: Date.now() + 1000 * 60 * 60 * 24 });
      return NextResponse.json({ imageUrl: img });
    }
  } catch {}

  return NextResponse.json({ imageUrl: "" });
}

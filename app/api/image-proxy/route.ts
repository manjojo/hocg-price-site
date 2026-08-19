import { NextRequest, NextResponse } from "next/server";

const ALLOWED_PREFIX = "https://hololive-official-cardgame.com/";

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");

  if (!url || !url.startsWith(ALLOWED_PREFIX)) {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }

  const res = await fetch(url);
  if (!res.ok) {
    return NextResponse.json({ error: "fetch failed" }, { status: 502 });
  }

  const buffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type") ?? "image/png";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}

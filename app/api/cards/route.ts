import { NextRequest, NextResponse } from "next/server";
import { getCardsFiltered } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const offset = Number(searchParams.get("offset") || 0);
  const limit = Math.min(Number(searchParams.get("limit") || 30), 100);

  const { cards, hasMore } = await getCardsFiltered({
    sort: searchParams.get("sort") || "latest",
    search: searchParams.get("search") || "",
    cardType: searchParams.get("cardType") || "",
    rarity: searchParams.get("rarity") || "",
    color: searchParams.get("color") || "",
    supportSubtype: searchParams.get("supportSubtype") || "",
    isLimited: searchParams.get("isLimited") || "",
    offset,
    limit,
  });

  return NextResponse.json({ cards, hasMore });
}

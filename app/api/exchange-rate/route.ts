import { NextResponse } from "next/server";
import { getLatestExchangeRate } from "@/lib/exchange";

export async function GET() {
  const rate = await getLatestExchangeRate();
  return NextResponse.json(rate);
}

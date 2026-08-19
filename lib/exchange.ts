import { db } from "./db";

export type ExchangeRate = { rate: number; fetched_at: string };

export async function getLatestExchangeRate(): Promise<ExchangeRate | null> {
  const result = await db.execute(
    `SELECT rate, fetched_at FROM exchange_rate
     WHERE currency_pair = 'JPY_KRW'
     ORDER BY fetched_at DESC LIMIT 1`
  );
  if (result.rows.length === 0) return null;
  return result.rows[0] as unknown as ExchangeRate;
}

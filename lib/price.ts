export function jpyToKrw(jpy: number, rate: number): number {
  return Math.round(jpy * rate);
}

export function usedMarketRange(krw: number): { min: number; max: number } {
  return { min: Math.round(krw * 0.5), max: krw };
}

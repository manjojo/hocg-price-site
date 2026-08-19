import { getLatestExchangeRate } from "@/lib/exchange";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default async function ExchangeRateBadge() {
  const rate = await getLatestExchangeRate();

  if (!rate) {
    return <span className="text-xs text-gray-400">환율 정보 없음</span>;
  }

  return (
    <span className="text-xs text-gray-500">
      1엔 = {rate.rate.toFixed(2)}원 ({formatDate(rate.fetched_at)} 기준)
    </span>
  );
}

import CartContents from "./CartContents";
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

export default async function CartSidebar() {
  const rate = await getLatestExchangeRate();

  return (
    <div className="border rounded-lg bg-white p-4 sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-lg font-bold">장바구니</h2>
        {rate ? (
          <span className="text-xs text-gray-500 text-right">
            100엔 = {(rate.rate * 100).toFixed(2)}원
            <br />
            ({formatDate(rate.fetched_at)} 기준)
          </span>
        ) : (
          <span className="text-xs text-gray-400">환율 정보 없음</span>
        )}
      </div>
      <CartContents />
    </div>
  );
}

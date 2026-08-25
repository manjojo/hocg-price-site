"use client";

import CartContents from "./CartContents";
import { useCart } from "@/contexts/CartContext";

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

export default function CartPanel({ onClose }: { onClose: () => void }) {
  const { krwRate, krwRateFetchedAt } = useCart();

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-black dark:border dark:border-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto p-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white text-xl leading-none"
          aria-label="닫기"
        >
          ✕
        </button>
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-lg font-bold dark:text-white">장바구니</h2>
          {krwRate != null && krwRateFetchedAt ? (
            <span className="text-xs text-gray-500 dark:text-gray-300 text-right">
              100엔 = {(krwRate * 100).toFixed(2)}원
              <br />
              ({formatDate(krwRateFetchedAt)} 기준)
            </span>
          ) : (
            <span className="text-xs text-gray-400 dark:text-gray-300">환율 정보 없음</span>
          )}
        </div>
        <CartContents />
      </div>
    </div>
  );
}

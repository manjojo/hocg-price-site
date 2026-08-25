"use client";

import { useState, useRef } from "react";
import { useCart } from "@/contexts/CartContext";
import { jpyToKrw } from "@/lib/price";

const OFFICIAL_BASE = "https://hololive-official-cardgame.com";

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

export default function CartContents() {
  const { items, removeItem, updateQuantity, clearCart, totalPrice, krwRate, krwRateFetchedAt } = useCart();
  const [percent, setPercent] = useState(70); // 중고거래 참고 비율 (기본값 70%)
  const [capturing, setCapturing] = useState(false);
  const captureRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) {
    return <p className="text-gray-400 dark:text-gray-300 text-sm py-8 text-center">담긴 카드가 없습니다.</p>;
  }

  const totalKrw = krwRate != null ? jpyToKrw(totalPrice, krwRate) : null;
  const referenceAmount = totalKrw != null ? Math.round((totalKrw * percent) / 100) : null;
  const referenceAmountJpy = Math.round((totalPrice * percent) / 100);

  // 화면에 보일 땐 시스템 다크모드를 따르고, "이미지로 저장" 캡처 순간만
  // 항상 밝은 배경/어두운 글자로 강제 고정 (다크모드에서 흰 글자가 그대로 찍혀
  // 안 보이는 이미지가 되는 걸 방지)
  const c = (normal: string, forcedLight: string) => (capturing ? forcedLight : normal);

  async function handleDownload() {
    if (!captureRef.current) return;
    setCapturing(true);
    // 캡처 모드 클래스가 반영될 때까지 한 프레임 대기
    await new Promise((r) => setTimeout(r, 50));
    try {
      const html2canvas = (await import("html2canvas-pro")).default;
      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
      });
      const link = document.createElement("a");
      const dateStr = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
      link.download = `hocg_cart_${dateStr}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      console.error("이미지 저장 실패:", e);
      alert("이미지 저장에 실패했습니다. 카드 이미지가 다른 사이트에서 오는 거라, 브라우저 정책상 캡처가 막힐 수 있어요.");
    } finally {
      setCapturing(false);
    }
  }

  return (
    <>
      <div ref={captureRef} className={c("bg-white dark:bg-black", "bg-white") + " p-2"}>
        {capturing && (
          <div className="text-center text-sm text-gray-500 mb-3 pb-2 border-b">
            hOCG 카드 가격 - 거래 참고용 ({new Date().toLocaleString("ko-KR")})
            {krwRate != null && krwRateFetchedAt && (
              <div className="mt-1">
                100엔 = {(krwRate * 100).toFixed(2)}원 ({formatDate(krwRateFetchedAt)} 기준)
              </div>
            )}
          </div>
        )}
        <ul className={c("divide-y divide-gray-200 dark:divide-gray-700", "divide-y")}>
          {items.map((item) => (
            <li key={item.id} className="py-3 flex gap-3 items-center">
              {item.image_url ? (
                <img
                  src={`/api/image-proxy?url=${encodeURIComponent(`${OFFICIAL_BASE}${item.image_url}`)}`}
                  alt={item.name}
                  className="w-12 aspect-[63/88] object-cover rounded"
                />
              ) : (
                <div className={c("w-12 aspect-[63/88] bg-gray-100 dark:bg-gray-900 rounded", "w-12 aspect-[63/88] bg-gray-100 rounded")} />
              )}
              <div className="flex-1 min-w-0">
                <div className={c("text-sm font-medium truncate dark:text-white", "text-sm font-medium truncate")}>
                  {item.name_kr || item.name}
                </div>
                <div className={c("text-xs text-gray-500 dark:text-gray-300", "text-xs text-gray-500")}>
                  {item.card_id} · {item.rarity}
                  {capturing && ` · 수량 ${item.quantity}`}
                </div>
                <div className={c("text-sm font-bold dark:text-white", "text-sm font-bold")}>
                  {item.sell_price != null ? `¥${item.sell_price.toLocaleString()}` : "-"}
                </div>
                {item.sell_price != null && krwRate != null && (
                  <div className={c("text-xs text-gray-500 dark:text-gray-300", "text-xs text-gray-500")}>
                    ₩{jpyToKrw(item.sell_price, krwRate).toLocaleString()}
                  </div>
                )}
              </div>
              {!capturing && (
                <>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 border border-gray-300 dark:border-white dark:text-white rounded"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm dark:text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 border border-gray-300 dark:border-white dark:text-white rounded"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-gray-400 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 text-sm ml-1"
                    aria-label="삭제"
                  >
                    ✕
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>

        <div className={c("mt-4 pt-4 border-t border-gray-200 dark:border-gray-700", "mt-4 pt-4 border-t")}>
          <div className="flex justify-between items-center">
            <span className={c("font-semibold dark:text-white", "font-semibold")}>합계</span>
            <span className={c("text-xl font-bold dark:text-white", "text-xl font-bold")}>¥{totalPrice.toLocaleString()}</span>
          </div>
          {totalKrw != null && (
            <div className={c("flex justify-between items-center text-sm text-gray-500 dark:text-gray-300 mt-1", "flex justify-between items-center text-sm text-gray-500 mt-1")}>
              <span>원화 환산</span>
              <span>₩{totalKrw.toLocaleString()}</span>
            </div>
          )}
        </div>

        {totalKrw != null && (
          <div className={c("mt-3 pt-3 border-t border-gray-200 dark:border-gray-700", "mt-3 pt-3 border-t")}>
            <div className={c("flex justify-between items-center text-xs text-gray-500 dark:text-gray-300 mb-1", "flex justify-between items-center text-xs text-gray-500 mb-1")}>
              <span>중고거래 참고가 비율</span>
              <span className={c("font-medium text-gray-700 dark:text-gray-200", "font-medium text-gray-700")}>{percent}%</span>
            </div>
            {!capturing && (
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                className="w-full"
              />
            )}
            <div className="flex justify-between items-center text-sm mt-1">
              <span className={c("text-gray-500 dark:text-gray-300", "text-gray-500")}>참고 금액</span>
              <span className="text-right">
                <span className={c("font-bold text-base dark:text-white", "font-bold text-base")}>
                  ¥{referenceAmountJpy.toLocaleString()}
                </span>
                <span className={c("block text-xs text-gray-500 dark:text-gray-300", "block text-xs text-gray-500")}>
                  ₩{referenceAmount?.toLocaleString()}
                </span>
              </span>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleDownload}
        disabled={capturing}
        className="mt-3 w-full text-sm bg-indigo-600 text-white rounded py-2 hover:bg-indigo-700 disabled:opacity-50"
      >
        {capturing ? "이미지 생성 중..." : "이미지로 저장"}
      </button>

      <button onClick={clearCart} className="mt-2 w-full text-sm text-gray-500 dark:text-gray-300 underline">
        비우기
      </button>
    </>
  );
}

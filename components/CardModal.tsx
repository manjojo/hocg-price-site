"use client";

import { useEffect, useState } from "react";
import PriceChart from "./PriceChart";
import { useCart } from "@/contexts/CartContext";
import { jpyToKrw, usedMarketRange } from "@/lib/price";

const OFFICIAL_BASE = "https://hololive-official-cardgame.com";

type CardDetail = {
  id: number;
  card_id: string;
  name: string;
  rarity: string;
  set_code: string;
  name_kr: string | null;
  card_type: string | null;
  color: string | null;
  image_url: string | null;
  support_subtype: string | null;
  is_limited: number | null;
  description_jp: string | null;
  sell_price: number | null;
};

type OtherPrint = { id: number; set_code: string; rarity: string; sell_price: number | null };
type PricePoint = { scraped_at: string; sell_price: number | null; stock_raw: string | null };

export default function CardModal({
  cardId,
  onClose,
  onSelectOther,
}: {
  cardId: number;
  onClose: () => void;
  onSelectOther: (id: number) => void;
}) {
  const [data, setData] = useState<{
    card: CardDetail;
    others: OtherPrint[];
    priceHistory: PricePoint[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const { krwRate } = useCart();

  useEffect(() => {
    setLoading(true);
    setData(null);
    fetch(`/api/cards/${cardId}`)
      .then((res) => res.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [cardId]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-black dark:border dark:border-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white text-xl leading-none"
          aria-label="닫기"
        >
          ✕
        </button>

        {loading && <p className="text-center py-10 text-gray-400 dark:text-gray-300">불러오는 중...</p>}

        {!loading && !data && (
          <p className="text-center py-10 text-gray-400 dark:text-gray-300">카드 정보를 찾을 수 없습니다.</p>
        )}

        {data && (
          <>
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="w-full sm:w-56 shrink-0">
                {data.card.image_url ? (
                  <img
                    src={`${OFFICIAL_BASE}${data.card.image_url}`}
                    alt={data.card.name}
                    className="w-full rounded-lg border border-gray-200 dark:border-white"
                  />
                ) : (
                  <div className="w-full aspect-[63/88] bg-gray-100 dark:bg-gray-900 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-400">
                    이미지 없음
                  </div>
                )}
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-bold">{data.card.name_kr || data.card.name}</h2>
                {data.card.name_kr && <p className="text-gray-500 dark:text-gray-300">{data.card.name}</p>}

                <div className="mt-3 text-sm text-gray-600 dark:text-gray-200 space-y-1">
                  <p>카드번호: {data.card.card_id}</p>
                  <p>레어도: {data.card.rarity}</p>
                  <p>세트: {data.card.set_code}</p>
                  {data.card.card_type && <p>타입: {data.card.card_type}</p>}
                  {data.card.color && <p>색상: {data.card.color}</p>}
                  {data.card.support_subtype && <p>서브타입: {data.card.support_subtype}</p>}
                  {data.card.is_limited === 1 && (
                    <p className="text-red-600 font-semibold">LIMITED</p>
                  )}
                </div>

                <div className="mt-4 text-2xl font-bold">
                  {data.card.sell_price != null
                    ? `¥${data.card.sell_price.toLocaleString()}`
                    : "가격 정보 없음"}
                </div>

                {data.card.sell_price != null && krwRate != null && (
                  <div className="mt-1 text-sm text-gray-600 dark:text-gray-200 space-y-0.5">
                    <div>
                      ₩{jpyToKrw(data.card.sell_price, krwRate).toLocaleString()} (환산)
                    </div>
                    <div className="text-gray-500 dark:text-gray-300">
                      중고거래 참고가: ₩
                      {usedMarketRange(jpyToKrw(data.card.sell_price, krwRate)).min.toLocaleString()}
                      {" ~ "}
                      ₩{usedMarketRange(jpyToKrw(data.card.sell_price, krwRate)).max.toLocaleString()}
                    </div>
                  </div>
                )}

                <PriceChart data={data.priceHistory} />
              </div>
            </div>

            {data.others.length > 0 && (
              <div className="mt-6">
                <h3 className="text-base font-semibold mb-2">다른 판본</h3>
                <ul className="divide-y divide-gray-200 dark:divide-white border border-gray-200 dark:border-white rounded-lg">
                  {data.others.map((o) => (
                    <li key={o.id}>
                      <button
                        onClick={() => onSelectOther(o.id)}
                        className="w-full flex justify-between px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-900 dark:text-white text-left"
                      >
                        <span>
                          {o.set_code} · {o.rarity}
                        </span>
                        <span className="font-medium">
                          {o.sell_price != null ? `¥${o.sell_price.toLocaleString()}` : "-"}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

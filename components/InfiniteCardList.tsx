"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import Filters, { FilterState } from "./Filters";
import CardModal from "./CardModal";
import { useCart } from "@/contexts/CartContext";
import { jpyToKrw } from "@/lib/price";

type CardRow = {
  id: number;
  card_id: string;
  name: string;
  rarity: string;
  name_kr: string | null;
  card_type: string | null;
  color: string | null;
  image_url: string | null;
  sell_price: number | null;
};

const OFFICIAL_BASE = "https://hololive-official-cardgame.com";
const BATCH_SIZE = 30;
const ROW_HEIGHT_ESTIMATE = 340;

function getColumns(width: number) {
  if (width >= 1280) return 4;
  if (width >= 768) return 3;
  return 2;
}

export default function InfiniteCardList() {
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    sort: "latest",
    search: "",
    cardType: "",
    rarity: "",
    color: "",
    supportSubtype: "",
    isLimited: "",
  });

  // 검색어는 타이핑 중 매번 요청하지 않도록 디바운스
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  const effectiveFilters = { ...filters, search: debouncedSearch };

  const [cards, setCards] = useState<CardRow[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const [columns, setColumns] = useState(2);
  useEffect(() => {
    function update() {
      setColumns(getColumns(window.innerWidth));
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const buildQuery = useCallback(
    (currentOffset: number) => {
      const params = new URLSearchParams();
      params.set("offset", String(currentOffset));
      params.set("limit", String(BATCH_SIZE));
      params.set("sort", effectiveFilters.sort);
      if (effectiveFilters.search) params.set("search", effectiveFilters.search);
      if (effectiveFilters.cardType) params.set("cardType", effectiveFilters.cardType);
      if (effectiveFilters.rarity) params.set("rarity", effectiveFilters.rarity);
      if (effectiveFilters.color) params.set("color", effectiveFilters.color);
      if (effectiveFilters.supportSubtype)
        params.set("supportSubtype", effectiveFilters.supportSubtype);
      if (effectiveFilters.isLimited) params.set("isLimited", effectiveFilters.isLimited);
      return params.toString();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [
      effectiveFilters.sort,
      effectiveFilters.search,
      effectiveFilters.cardType,
      effectiveFilters.rarity,
      effectiveFilters.color,
      effectiveFilters.supportSubtype,
      effectiveFilters.isLimited,
    ]
  );

  // 필터/정렬/검색이 바뀌면 목록을 처음부터 다시 불러옴
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/cards?${buildQuery(0)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setCards(data.cards);
        setOffset(data.cards.length);
        setHasMore(data.hasMore);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildQuery]);

  const loadingRef = useRef(loading);
  loadingRef.current = loading;
  const hasMoreRef = useRef(hasMore);
  hasMoreRef.current = hasMore;

  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMoreRef.current) return;
    setLoading(true);
    fetch(`/api/cards?${buildQuery(offset)}`)
      .then((res) => res.json())
      .then((data) => {
        setCards((prev) => [...prev, ...data.cards]);
        setOffset((prev) => prev + data.cards.length);
        setHasMore(data.hasMore);
      })
      .finally(() => setLoading(false));
  }, [buildQuery, offset]);

  const rowCount = Math.ceil(cards.length / columns);

  const rowVirtualizer = useWindowVirtualizer({
    count: hasMore ? rowCount + 1 : rowCount, // 마지막에 로딩 트리거용 row 하나 추가
    estimateSize: () => ROW_HEIGHT_ESTIMATE,
    overscan: 3,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const lastItem = virtualItems[virtualItems.length - 1];

  useEffect(() => {
    if (!lastItem) return;
    if (lastItem.index >= rowCount - 1 && hasMore && !loading) {
      loadMore();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastItem?.index, rowCount, hasMore, loading, loadMore]);

  return (
    <div>
      <Filters value={filters} onChange={setFilters} />

      {cards.length === 0 && !loading ? (
        <p className="text-center text-gray-500 dark:text-gray-300 mt-8">조건에 맞는 카드가 없습니다.</p>
      ) : (
        <div style={{ position: "relative", height: rowVirtualizer.getTotalSize() }}>
          {virtualItems.map((virtualRow) => {
            const isLoaderRow = virtualRow.index >= rowCount;
            const rowCards = isLoaderRow
              ? []
              : cards.slice(virtualRow.index * columns, virtualRow.index * columns + columns);

            return (
              <div
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {isLoaderRow ? (
                  <div className="text-center py-4 text-sm text-gray-400 dark:text-gray-300">불러오는 중...</div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 pb-5">
                    {rowCards.map((card) => (
                      <CardItem key={card.id} card={card} onLongPress={() => setSelectedCardId(card.id)} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedCardId != null && (
        <CardModal
          cardId={selectedCardId}
          onClose={() => setSelectedCardId(null)}
          onSelectOther={(id) => setSelectedCardId(id)}
        />
      )}
    </div>
  );
}

function CardItem({ card, onLongPress }: { card: CardRow; onLongPress: () => void }) {
  const { addItem, krwRate } = useCart();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);
  const [justAdded, setJustAdded] = useState(false);

  function handlePointerDown() {
    longPressTriggered.current = false;
    timerRef.current = setTimeout(() => {
      longPressTriggered.current = true;
      onLongPress();
    }, 500); // 0.5초 이상 누르면 상세정보
  }

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function handlePointerUp() {
    clearTimer();
    if (!longPressTriggered.current) {
      // 짧은 클릭 -> 장바구니에 담기
      addItem({
        id: card.id,
        card_id: card.card_id,
        name: card.name,
        name_kr: card.name_kr,
        rarity: card.rarity,
        image_url: card.image_url,
        sell_price: card.sell_price,
      });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 400);
    }
  }

  return (
    <button
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={clearTimer}
      onContextMenu={(e) => e.preventDefault()} // 모바일 길게 누르기 시 기본 메뉴 방지
      className={`border border-gray-200 dark:border-white rounded-lg p-3 flex flex-col items-center text-center bg-white dark:bg-black hover:shadow-md transition-all text-left select-none ${
        justAdded ? "ring-2 ring-green-400" : ""
      }`}
    >
      {card.image_url ? (
        <img
          src={`${OFFICIAL_BASE}${card.image_url}`}
          alt={card.name}
          className="w-full aspect-[63/88] object-cover rounded pointer-events-none"
          loading="lazy"
        />
      ) : (
        <div className="w-full aspect-[63/88] bg-gray-100 dark:bg-gray-900 rounded flex items-center justify-center text-xs text-gray-400 dark:text-gray-400">
          이미지 없음
        </div>
      )}
      <div className="mt-2 text-base font-medium line-clamp-2 text-center w-full dark:text-white">{card.name_kr || card.name}</div>
      <div className="text-sm text-gray-500 dark:text-gray-300 mt-0.5">
        {card.card_id} · {card.rarity}
      </div>
      <div className="mt-1 font-bold text-base dark:text-white">
        {card.sell_price != null ? `¥${card.sell_price.toLocaleString()}` : "가격 정보 없음"}
      </div>
      {card.sell_price != null && krwRate != null && (
        <div className="text-xs text-gray-500 dark:text-gray-300">
          ₩{jpyToKrw(card.sell_price, krwRate).toLocaleString()}
        </div>
      )}
      {justAdded && <div className="text-xs text-green-600 dark:text-green-400 mt-1">담았습니다</div>}
    </button>
  );
}

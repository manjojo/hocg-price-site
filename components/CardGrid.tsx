import { CardRow } from "@/lib/queries";

const OFFICIAL_BASE = "https://hololive-official-cardgame.com";

export default function CardGrid({ cards }: { cards: CardRow[] }) {
  if (cards.length === 0) {
    return <p className="text-gray-500 text-sm">표시할 카드가 없습니다.</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {cards.map((card) => (
        <div
          key={card.id}
          className="border rounded-lg p-2 flex flex-col items-center text-center bg-white"
        >
          {card.image_url ? (
            <img
              src={`${OFFICIAL_BASE}${card.image_url}`}
              alt={card.name}
              className="w-full aspect-[63/88] object-cover rounded"
            />
          ) : (
            <div className="w-full aspect-[63/88] bg-gray-100 rounded flex items-center justify-center text-xs text-gray-400">
              이미지 없음
            </div>
          )}
          <div className="mt-2 text-sm font-medium line-clamp-2">
            {card.name_kr || card.name}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">
            {card.card_id} · {card.rarity}
          </div>
          <div className="mt-1 font-bold text-sm">
            {card.sell_price != null
              ? `¥${card.sell_price.toLocaleString()}`
              : "가격 정보 없음"}
          </div>
        </div>
      ))}
    </div>
  );
}

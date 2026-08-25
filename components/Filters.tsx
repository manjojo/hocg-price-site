"use client";

export type FilterState = {
  sort: string;
  search: string;
  cardType: string;
  rarity: string;
  color: string;
  supportSubtype: string;
  isLimited: string;
};

const CARD_TYPES = ["ホロメン", "Buzzホロメン", "推しホロメン", "サポート", "エール"];
const COLORS = ["white", "green", "red", "blue", "purple", "yellow"];
const SUPPORT_SUBTYPES = ["スタッフ", "アイテム", "イベント", "ツール", "マスコット", "ファン"];

export default function Filters({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (v: FilterState) => void;
}) {
  function update(patch: Partial<FilterState>) {
    onChange({ ...value, ...patch });
  }

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      <input
        type="text"
        placeholder="카드 이름/번호 검색"
        value={value.search}
        onChange={(e) => update({ search: e.target.value })}
        className="border border-gray-300 dark:border-white rounded px-3 py-2 text-sm flex-1 min-w-[160px] bg-white dark:bg-black dark:text-white"
      />

      <select
        value={value.sort}
        onChange={(e) => update({ sort: e.target.value })}
        className="border border-gray-300 dark:border-white rounded px-2 py-2 text-sm bg-white dark:bg-black dark:text-white"
      >
        <option value="latest">최신순</option>
        <option value="price_desc">가격 높은순</option>
        <option value="price_asc">가격 낮은순</option>
        <option value="card_id">카드번호순</option>
      </select>

      <select
        value={value.cardType}
        onChange={(e) => update({ cardType: e.target.value, supportSubtype: "", isLimited: "" })}
        className="border border-gray-300 dark:border-white rounded px-2 py-2 text-sm bg-white dark:bg-black dark:text-white"
      >
        <option value="">전체 타입</option>
        {CARD_TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      <select
        value={value.color}
        onChange={(e) => update({ color: e.target.value })}
        className="border border-gray-300 dark:border-white rounded px-2 py-2 text-sm bg-white dark:bg-black dark:text-white"
      >
        <option value="">전체 색상</option>
        {COLORS.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      {value.cardType === "サポート" && (
        <>
          <select
            value={value.supportSubtype}
            onChange={(e) => update({ supportSubtype: e.target.value })}
            className="border border-gray-300 dark:border-white rounded px-2 py-2 text-sm bg-white dark:bg-black dark:text-white"
          >
            <option value="">전체 서브타입</option>
            {SUPPORT_SUBTYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1 text-sm border border-gray-300 dark:border-white rounded px-2 py-2 bg-white dark:bg-black dark:text-white">
            <input
              type="checkbox"
              checked={value.isLimited === "1"}
              onChange={(e) => update({ isLimited: e.target.checked ? "1" : "" })}
            />
            LIMITED만
          </label>
        </>
      )}
    </div>
  );
}

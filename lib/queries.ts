import { db } from "./db";

export type SortOption = "latest" | "price_desc" | "price_asc" | "card_id";

const ORDER_BY: Record<SortOption, string> = {
  latest: "c.first_seen_at DESC",
  price_desc: "ph.sell_price DESC",
  price_asc: "ph.sell_price ASC",
  card_id: "c.card_id ASC",
};

export function resolveSort(sort: string | undefined): SortOption {
  if (
    sort === "price_desc" ||
    sort === "price_asc" ||
    sort === "card_id" ||
    sort === "latest"
  ) {
    return sort;
  }
  return "latest";
}

export type CardRow = {
  id: number;
  card_id: string;
  name: string;
  rarity: string;
  set_code: string;
  name_kr: string | null;
  card_type: string | null;
  color: string | null;
  image_url: string | null;
  sell_price: number | null;
};

export type FilterParams = {
  sort: string;
  search: string;
  cardType: string;
  rarity: string;
  color: string;
  supportSubtype: string;
  isLimited: string;
  offset: number;
  limit: number;
};

// card_master 조인 공통 부분 (우선순위 순):
// 1. cm_override: 자동 매칭이 안 되는 예외 카드를 수동으로 지정해둔 것 (card_image_overrides)
// 1.5 cm_match: 파이썬 match_cards.py 가 세트 소속·소거법·이미지 유사도로 연결해 둔 판본 (cards.matched_official_id)
//              연결된 카드는 아래 cm_exact/cm_default 를 쓰지 않는다 (중복 행 방지).
// 2. cm_exact: 이 카드가 등록된 세트(sets.set_name)가 공식 사이트의 収録商品 원문(expansion_text) 안에
//              부분 문자열로 포함되는 판본
// 3. cm_default: 그것도 없을 때 쓸 대표 판본(is_primary=1)
// 상관 서브쿼리를 쓰면 Turso(libSQL)에서 에러가 나서, 단순 조인 + COALESCE로 처리.
const CARD_MASTER_JOIN = `
    LEFT JOIN card_image_overrides ov ON ov.card_row_id = c.id
    LEFT JOIN card_master cm_override ON cm_override.official_id = ov.official_id
    LEFT JOIN card_master cm_match ON cm_match.official_id = c.matched_official_id
    LEFT JOIN sets s ON s.set_code = c.set_code
    LEFT JOIN card_master cm_exact
      ON c.matched_official_id IS NULL
      AND cm_exact.card_id = c.card_id AND cm_exact.rarity = c.rarity
      AND s.set_name IS NOT NULL AND s.set_name != ''
      AND INSTR(cm_exact.expansion_text, s.set_name) > 0
    LEFT JOIN card_master cm_default
      ON c.matched_official_id IS NULL
      AND cm_default.card_id = c.card_id AND cm_default.rarity = c.rarity
      AND cm_default.is_primary = 1
`;

const CARD_MASTER_FIELDS = `
      COALESCE(cm_override.name_kr, cm_match.name_kr, cm_exact.name_kr, cm_default.name_kr) as name_kr,
      COALESCE(cm_override.card_type, cm_match.card_type, cm_exact.card_type, cm_default.card_type) as card_type,
      COALESCE(cm_override.color, cm_match.color, cm_exact.color, cm_default.color) as color,
      COALESCE(cm_override.image_url, cm_match.image_url, cm_exact.image_url, cm_default.image_url) as image_url
`;

export async function getCardsFiltered(params: FilterParams) {
  const sort = resolveSort(params.sort);
  const orderBy = ORDER_BY[sort];

  const conditions: string[] = [];
  const args: (string | number)[] = [];

  if (params.search) {
    conditions.push(
      "(c.card_id LIKE ? OR c.name LIKE ? OR COALESCE(cm_override.name_kr, cm_match.name_kr, cm_exact.name_kr, cm_default.name_kr) LIKE ?)"
    );
    const like = `%${params.search}%`;
    args.push(like, like, like);
  }
  if (params.cardType) {
    conditions.push("COALESCE(cm_override.card_type, cm_match.card_type, cm_exact.card_type, cm_default.card_type) = ?");
    args.push(params.cardType);
  }
  if (params.rarity) {
    conditions.push("c.rarity = ?");
    args.push(params.rarity);
  }
  if (params.color) {
    conditions.push("COALESCE(cm_override.color, cm_match.color, cm_exact.color, cm_default.color) = ?");
    args.push(params.color);
  }
  if (params.supportSubtype) {
    conditions.push(
      "COALESCE(cm_override.support_subtype, cm_match.support_subtype, cm_exact.support_subtype, cm_default.support_subtype) = ?"
    );
    args.push(params.supportSubtype);
  }
  if (params.isLimited === "1") {
    conditions.push("COALESCE(cm_override.is_limited, cm_match.is_limited, cm_exact.is_limited, cm_default.is_limited) = 1");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  // orderBy는 고정 화이트리스트(ORDER_BY)에서만 나오므로 SQL 인젝션 위험 없음.
  // 나머지 값은 전부 파라미터 바인딩(?) 사용.
  const sql = `
    SELECT
      c.id, c.card_id, c.name, c.rarity, c.set_code,
      ${CARD_MASTER_FIELDS},
      ph.sell_price
    FROM cards c
    ${CARD_MASTER_JOIN}
    LEFT JOIN price_history ph ON ph.card_row_id = c.id
      AND ph.scraped_at = (
        SELECT MAX(scraped_at) FROM price_history WHERE card_row_id = c.id
      )
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `;

  // limit보다 1개 더 가져와서, 다음 배치가 더 있는지(hasMore) 판단
  const result = await db.execute({
    sql,
    args: [...args, params.limit + 1, params.offset],
  });

  const rows = result.rows as unknown as CardRow[];
  const hasMore = rows.length > params.limit;
  const cards = hasMore ? rows.slice(0, params.limit) : rows;

  return { cards, hasMore };
}

export async function getCardDetail(id: number) {
  const result = await db.execute({
    sql: `
      SELECT
        c.id, c.card_id, c.name, c.rarity, c.set_code,
        ${CARD_MASTER_FIELDS},
        COALESCE(cm_override.support_subtype, cm_match.support_subtype, cm_exact.support_subtype, cm_default.support_subtype) as support_subtype,
        COALESCE(cm_override.is_limited, cm_match.is_limited, cm_exact.is_limited, cm_default.is_limited) as is_limited,
        COALESCE(cm_override.description_jp, cm_match.description_jp, cm_exact.description_jp, cm_default.description_jp) as description_jp,
        ph.sell_price
      FROM cards c
      ${CARD_MASTER_JOIN}
      LEFT JOIN price_history ph ON ph.card_row_id = c.id
        AND ph.scraped_at = (SELECT MAX(scraped_at) FROM price_history WHERE card_row_id = c.id)
      WHERE c.id = ?
    `,
    args: [id],
  });

  if (result.rows.length === 0) return null;
  const card = result.rows[0] as unknown as CardRow & {
    support_subtype: string | null;
    is_limited: number | null;
    description_jp: string | null;
  };

  // 같은 card_id를 가진 다른 재수록판/레어도
  const othersResult = await db.execute({
    sql: `
      SELECT c.id, c.set_code, c.rarity, ph.sell_price
      FROM cards c
      LEFT JOIN price_history ph ON ph.card_row_id = c.id
        AND ph.scraped_at = (SELECT MAX(scraped_at) FROM price_history WHERE card_row_id = c.id)
      WHERE c.card_id = ? AND c.id != ?
      ORDER BY c.set_code, c.rarity
    `,
    args: [card.card_id, id],
  });

  // 이 카드(이 재수록판)의 가격 변동 이력 - 최신 10개만, 그래프엔 시간순으로 표시
  const historyResult = await db.execute({
    sql: `
      SELECT scraped_at, sell_price, stock_raw
      FROM price_history
      WHERE card_row_id = ?
      ORDER BY scraped_at DESC
      LIMIT 10
    `,
    args: [id],
  });

  type OtherPrint = { id: number; set_code: string; rarity: string; sell_price: number | null };
  type PricePoint = { scraped_at: string; sell_price: number | null; stock_raw: string | null };
  return {
    card,
    others: othersResult.rows as unknown as OtherPrint[],
    priceHistory: (historyResult.rows as unknown as PricePoint[]).reverse(),
  };
}
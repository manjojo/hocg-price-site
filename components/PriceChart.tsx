"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type PricePoint = { scraped_at: string; sell_price: number | null; stock_raw?: string | null };

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div className="bg-white dark:bg-black border border-gray-200 dark:border-white rounded shadow-sm px-3 py-2 text-xs">
      <div className="text-gray-500 dark:text-gray-300 mb-1">{label}</div>
      <div className="font-semibold dark:text-white">¥{Number(point.price).toLocaleString()}</div>
      {point.stock && <div className="text-gray-500 dark:text-gray-300 mt-0.5">재고: {point.stock}</div>}
    </div>
  );
}

export default function PriceChart({ data }: { data: PricePoint[] }) {
  const chartData = data
    .filter((d) => d.sell_price != null)
    .map((d) => ({
      date: new Date(d.scraped_at).toLocaleString("ko-KR", {
        timeZone: "Asia/Seoul",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
      price: d.sell_price as number,
      stock: d.stock_raw ?? null,
    }));

  if (chartData.length < 2) {
    return (
      <p className="text-sm text-gray-400 dark:text-gray-300 mt-4">
        아직 가격 추이를 보여줄 만큼 데이터가 쌓이지 않았습니다.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold mb-2 dark:text-white">가격 추이</h3>
      <p className="text-xs text-gray-400 dark:text-gray-300 mb-1">그래프의 점에 마우스를 올리면(모바일은 탭) 해당 시점의 재고도 같이 보여요.</p>
      <div className="text-gray-600 dark:text-gray-200">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData} margin={{ bottom: 40 }}>
            <XAxis
              dataKey="date"
              fontSize={10}
              angle={-45}
              textAnchor="end"
              height={50}
              interval="preserveStartEnd"
              tick={{ fill: "currentColor" }}
            />
            <YAxis
              fontSize={11}
              width={60}
              tickFormatter={(v: number) => `¥${v.toLocaleString()}`}
              tick={{ fill: "currentColor" }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="price" stroke="#818cf8" dot={{ r: 3 }} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

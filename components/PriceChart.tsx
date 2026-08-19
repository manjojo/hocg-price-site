"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

type PricePoint = { scraped_at: string; sell_price: number | null };

export default function PriceChart({ data }: { data: PricePoint[] }) {
  const chartData = data
    .filter((d) => d.sell_price != null)
    .map((d) => ({
      date: new Date(d.scraped_at).toLocaleString("ko-KR", {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
      price: d.sell_price as number,
    }));

  if (chartData.length < 2) {
    return (
      <p className="text-sm text-gray-400 mt-4">
        아직 가격 추이를 보여줄 만큼 데이터가 쌓이지 않았습니다.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold mb-2">가격 추이</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ bottom: 40 }}>
          <XAxis
            dataKey="date"
            fontSize={10}
            angle={-45}
            textAnchor="end"
            height={50}
            interval="preserveStartEnd"
          />
          <YAxis
            fontSize={11}
            width={60}
            tickFormatter={(v: number) => `¥${v.toLocaleString()}`}
          />
          <Tooltip formatter={(v: number) => [`¥${v.toLocaleString()}`, "가격"]} />
          <Line type="monotone" dataKey="price" stroke="#4f46e5" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

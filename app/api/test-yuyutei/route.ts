// app/api/test-yuyutei/route.ts
export async function GET() {
  const res = await fetch("https://yuyu-tei.jp/top/hocg", {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    },
  });

  return Response.json({
    status: res.status,
    ok: res.ok,
  });
}
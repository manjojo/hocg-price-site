import InfiniteCardList from "@/components/InfiniteCardList";
import CartSidebar from "@/components/CartSidebar";

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto p-4 flex flex-col md:flex-row gap-6">
      <div className="flex-1 min-w-0">
        <h1 className="text-2xl font-bold mb-4">hOCG 카드 가격</h1>
        <InfiniteCardList />
      </div>

      {/* 데스크탑(md 이상)에서만 우측 1/3 정도를 장바구니로 사용 */}
      <aside className="hidden md:block w-full md:w-80 lg:w-96 shrink-0">
        <CartSidebar />
      </aside>
    </div>
  );
}

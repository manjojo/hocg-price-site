"use client";

import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import CartPanel from "./CartPanel";

export default function CartButton() {
  const { totalCount } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed bottom-5 right-5 bg-indigo-600 text-white rounded-full w-14 h-14 shadow-lg flex items-center justify-center text-2xl z-40 hover:bg-indigo-700"
        aria-label="장바구니 열기"
      >
        🛒
        {totalCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {totalCount}
          </span>
        )}
      </button>
      {open && <CartPanel onClose={() => setOpen(false)} />}
    </>
  );
}

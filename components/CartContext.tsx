"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

export type CartCard = {
  id: number;
  card_id: string;
  name: string;
  name_kr: string | null;
  rarity: string;
  image_url: string | null;
  sell_price: number | null;
};

type CartItem = CartCard & { quantity: number };

type CartContextValue = {
  items: CartItem[];
  addItem: (card: CartCard) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalCount: number;
  totalPrice: number;
  krwRate: number | null;
  krwRateFetchedAt: string | null;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [krwRate, setKrwRate] = useState<number | null>(null);
  const [krwRateFetchedAt, setKrwRateFetchedAt] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/exchange-rate")
      .then((res) => res.json())
      .then((data) => {
        setKrwRate(data?.rate ?? null);
        setKrwRateFetchedAt(data?.fetched_at ?? null);
      })
      .catch(() => {
        setKrwRate(null);
        setKrwRateFetchedAt(null);
      });
  }, []);

  const addItem = useCallback((card: CartCard) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === card.id);
      if (existing) {
        return prev.map((i) =>
          i.id === card.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...card, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.id !== id);
      return prev.map((i) => (i.id === id ? { ...i, quantity } : i));
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce(
    (sum, i) => sum + (i.sell_price ?? 0) * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalCount,
        totalPrice,
        krwRate,
        krwRateFetchedAt,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

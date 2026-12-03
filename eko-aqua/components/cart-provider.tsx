"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartLine = { sku: string; qty: number };

type CartNotice = { sku: string; qty: number; token: number };

type CartContextValue = {
  items: CartLine[];
  count: number;
  notice: CartNotice | null;
  add: (sku: string, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  dismissNotice: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const KEY = "eko-aqua-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<CartNotice | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          // Read after mount so the server HTML does not depend on local storage.
          // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only cart
          setItems(
            parsed.filter(
              (item) =>
                item &&
                typeof item.sku === "string" &&
                Number.isInteger(item.qty) &&
                item.qty > 0,
            ),
          );
        }
      }
    } catch {
      /* ignore broken local storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.qty, 0),
      notice,
      add: (sku, qty = 1) => {
        const nextQty = Math.min(99, qty);
        setItems((prev) => {
          const hit = prev.find((item) => item.sku === sku);
          if (!hit) return [...prev, { sku, qty: nextQty }];
          return prev.map((item) =>
            item.sku === sku
              ? { ...item, qty: Math.min(99, item.qty + qty) }
              : item,
          );
        });
        setNotice({ sku, qty: nextQty, token: Date.now() });
      },
      setQty: (sku, qty) => {
        setItems((prev) =>
          qty < 1
            ? prev.filter((item) => item.sku !== sku)
            : prev.map((item) =>
                item.sku === sku ? { ...item, qty: Math.min(99, qty) } : item,
              ),
        );
      },
      remove: (sku) =>
        setItems((prev) => prev.filter((item) => item.sku !== sku)),
      clear: () => setItems([]),
      dismissNotice: () => setNotice(null),
    }),
    [items, notice],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

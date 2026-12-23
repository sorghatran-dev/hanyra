import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  variantId: string;
  name: string;
  size: string;
  color: string;
  price: number;
  image?: string;
  quantity: number;
  /** آخرین موجودی دیده‌شده؛ سقف تعداد در سبد. سرور دوباره چک می‌کند. */
  stock?: number;
};

type CartState = {
  items: CartItem[];
  couponCode: string | null;
  discountAmount: number;
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  setCoupon: (code: string, discountAmount: number) => void;
  clearCoupon: () => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      discountAmount: 0,
      addItem: (item) => {
        const existing = get().items.find((i) => i.variantId === item.variantId);
        const stock = item.stock ?? existing?.stock ?? 20;
        const requested = (existing?.quantity ?? 0) + item.quantity;
        const quantity = Math.min(stock, Math.max(1, Math.floor(requested)));
        const next = { ...(existing ?? item), ...item, quantity, stock };
        if (existing) {
          set({ items: get().items.map((i) => (i.variantId === item.variantId ? next : i)) });
        } else {
          set({ items: [...get().items, next] });
        }
      },
      removeItem: (variantId) => set({ items: get().items.filter((i) => i.variantId !== variantId) }),
      setQuantity: (variantId, quantity) => {
        if (!Number.isFinite(quantity) || quantity < 1) {
          set({ items: get().items.filter((i) => i.variantId !== variantId) });
          return;
        }
        set({
          items: get().items.map((i) => {
            if (i.variantId !== variantId) return i;
            const cap = i.stock ?? 20;
            return { ...i, quantity: Math.min(cap, Math.max(1, Math.floor(quantity))) };
          }),
        });
      },
      setCoupon: (code, discountAmount) => set({ couponCode: code, discountAmount }),
      clearCoupon: () => set({ couponCode: null, discountAmount: 0 }),
      clear: () => set({ items: [], couponCode: null, discountAmount: 0 }),
    }),
    { name: "maison-cart" }
  )
);

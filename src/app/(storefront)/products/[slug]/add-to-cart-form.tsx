"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/cart-store";
import { formatToman } from "@/lib/utils";

export default function AddToCartForm({ product }: { product: any }) {
  const sizes = useMemo(() => [...new Set(product.variants.map((v: any) => v.size))] as string[], [product]);
  const [size, setSize] = useState<string>(sizes[0] ?? "");
  const colors = useMemo(
    () => product.variants.filter((v: any) => v.size === size),
    [product, size]
  );
  const [variantId, setVariantId] = useState<string>(colors[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const selected = product.variants.find((v: any) => v.id === variantId);
  const unitPrice = product.basePrice + (selected?.priceDelta ?? 0);
  const maxQty = selected?.stock ?? 1;

  function chooseSize(next: string) {
    setSize(next);
    const firstInStock = product.variants.find((v: any) => v.size === next && v.stock > 0);
    const first = product.variants.find((v: any) => v.size === next);
    setVariantId((firstInStock ?? first)?.id);
    setQty(1);
    setAdded(false);
  }

  return (
    <div className="space-y-5">
      <div className="text-xl font-semibold">{formatToman(unitPrice)}</div>
      <div>
        <div className="text-sm mb-2">سایز</div>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const available = product.variants.some((v: any) => v.size === s && v.stock > 0);
            return (
              <button
                key={s}
                type="button"
                onClick={() => chooseSize(s)}
                className={`min-w-12 px-3 py-1.5 border rounded-full text-sm transition-colors ${
                  size === s ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-accent"
                } ${available ? "" : "opacity-40"}`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <div className="text-sm mb-2">رنگ</div>
        <div className="flex flex-wrap gap-2">
          {colors.map((v: any) => (
            <button
              key={v.id}
              type="button"
              disabled={v.stock < 1}
              onClick={() => {
                setVariantId(v.id);
                setQty(1);
                setAdded(false);
              }}
              className={`px-3 py-1.5 border rounded-full text-sm transition-colors disabled:opacity-40 ${
                variantId === v.id ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-accent"
              }`}
            >
              {v.color}
              {v.stock < 1 ? " · ناموجود" : ""}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {selected?.stock > 0 ? `${selected.stock.toLocaleString("fa-IR")} عدد موجود` : "این ترکیب ناموجود است"}
        </span>
        <div className="flex items-center border border-border rounded-full">
          <button type="button" className="w-8 h-8" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="کم کردن">−</button>
          <span className="w-6 text-center tabular-nums">{qty}</span>
          <button
            type="button"
            className="w-8 h-8 disabled:opacity-30"
            disabled={qty >= maxQty}
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            aria-label="زیاد کردن"
          >
            +
          </button>
        </div>
      </div>
      <button
        disabled={!selected || selected.stock < 1}
        onClick={() => {
          addItem({
            productId: product.id,
            variantId: selected.id,
            name: product.name,
            size: selected.size,
            color: selected.color,
            price: unitPrice,
            image: product.images[0]?.url,
            quantity: qty,
            stock: selected.stock,
          });
          setAdded(true);
        }}
        className="w-full bg-cta text-cta-foreground rounded-full py-3 font-medium disabled:opacity-50 hover:brightness-110 transition"
      >
        {!selected || selected.stock < 1 ? "ناموجود" : "افزودن به سبد خرید"}
      </button>
      {added && (
        <p className="text-sm text-center">
          به سبد اضافه شد.{" "}
          <Link href="/cart" className="text-accent hover:underline">مشاهده سبد</Link>
        </p>
      )}
    </div>
  );
}

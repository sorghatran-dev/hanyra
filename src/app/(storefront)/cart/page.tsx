"use client";
import { useCartStore } from "@/lib/cart-store";
import { formatToman } from "@/lib/utils";
import { useCouponSync } from "@/lib/use-coupon-sync";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import CouponBox from "./coupon-box";
import PriceBreakdown from "@/components/price-breakdown";

export default function CartPage() {
  const { items, removeItem, setQuantity, discountAmount, couponCode } = useCartStore();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  useCouponSync(subtotal);

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-lg font-medium mb-2">سبد خرید خالی است</p>
        <p className="text-muted-foreground text-sm mb-6">مانتو، عبا، روسری یا چادر را از فروشگاه انتخاب کنید.</p>
        <Link href="/products" className="inline-block bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm">
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold mb-5">سبد خرید</h1>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.variantId} className="flex items-center gap-3 sm:gap-4 border border-border/60 rounded-2xl p-3 bg-card">
              <div className="w-16 h-20 sm:w-20 sm:h-24 bg-muted rounded-xl overflow-hidden shrink-0">
                {item.image && <img src={item.image} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm sm:text-base truncate">{item.name}</div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  سایز {item.size} · {item.color}
                </div>
                <div className="text-sm font-medium mt-1">{formatToman(item.price)}</div>
              </div>
              <div className="flex items-center border border-border rounded-full">
                <button
                  type="button"
                  className="w-8 h-8 grid place-items-center"
                  onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                  aria-label="کم کردن"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                <button
                  type="button"
                  className="w-8 h-8 grid place-items-center disabled:opacity-30"
                  disabled={item.stock !== undefined && item.quantity >= item.stock}
                  onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                  aria-label="زیاد کردن"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <button onClick={() => removeItem(item.variantId)} className="text-cta p-1.5" aria-label="حذف">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <aside className="border border-border/70 rounded-2xl bg-card p-5 sticky top-24">
        <h2 className="font-semibold mb-4">خلاصه سفارش</h2>
        <CouponBox subtotal={subtotal} />
        <div className="mt-4">
          <PriceBreakdown subtotal={subtotal} discountAmount={discountAmount} couponCode={couponCode} />
        </div>
        <Link
          href="/checkout"
          className="mt-5 block bg-cta text-cta-foreground px-7 py-3 rounded-full text-center font-medium hover:brightness-110 transition"
        >
          ادامه خرید
        </Link>
      </aside>
    </div>
  );
}

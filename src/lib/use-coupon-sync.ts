"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cart-store";

/** اگر مبلغ سبد بعد از اعمال کد عوض شود، تخفیف دوباره از سرور گرفته می‌شود. */
export function useCouponSync(subtotal: number) {
  const couponCode = useCartStore((s) => s.couponCode);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);

  useEffect(() => {
    if (!couponCode) return;
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const data = await res.json();
      if (cancelled) return;
      if (!data.valid) clearCoupon();
      else setCoupon(couponCode, data.discountAmount);
    })();
    return () => {
      cancelled = true;
    };
  }, [couponCode, subtotal, setCoupon, clearCoupon]);
}

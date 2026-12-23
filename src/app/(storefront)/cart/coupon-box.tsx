"use client";
import { useState } from "react";
import { useCartStore } from "@/lib/cart-store";
import { formatToman } from "@/lib/utils";
import { Tag, X } from "lucide-react";

export default function CouponBox({ subtotal }: { subtotal: number }) {
  const { couponCode, discountAmount, setCoupon, clearCoupon } = useCartStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function apply() {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: input.trim(), subtotal }),
      });
      const data = await res.json();
      if (!data.valid) {
        setError(data.error);
        return;
      }
      setCoupon(input.trim().toUpperCase(), data.discountAmount);
      setInput("");
    } finally {
      setLoading(false);
    }
  }

  if (couponCode) {
    return (
      <div className="flex items-center justify-between bg-muted rounded-md px-3 py-2 text-sm">
        <span className="flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-accent" />
          کد <span className="font-mono font-medium">{couponCode}</span> اعمال شد — {formatToman(discountAmount)} تخفیف
        </span>
        <button onClick={clearCoupon} className="text-cta">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="کد تخفیف را وارد کنید"
          className="flex-1 border border-border rounded-md px-3 py-2 text-sm"
        />
        <button
          onClick={apply}
          disabled={loading}
          className="px-4 py-2 border border-border rounded-md text-sm disabled:opacity-50 hover:border-accent"
        >
          {loading ? "..." : "اعمال"}
        </button>
      </div>
      {error && <p className="text-xs text-cta mt-1">{error}</p>}
    </div>
  );
}

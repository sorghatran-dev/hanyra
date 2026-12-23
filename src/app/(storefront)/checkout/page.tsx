"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/cart-store";
import { useCouponSync } from "@/lib/use-coupon-sync";
import { orderTotal } from "@/lib/pricing";
import { formatToman } from "@/lib/utils";
import Link from "next/link";
import PriceBreakdown from "@/components/price-breakdown";

const fields = [
  ["fullName", "نام و نام خانوادگی", "name"],
  ["province", "استان", "address-level1"],
  ["city", "شهر", "address-level2"],
  ["line1", "آدرس کامل", "street-address"],
  ["postalCode", "کد پستی", "postal-code"],
  ["phone", "شماره موبایل", "tel"],
] as const;

const empty = { fullName: "", province: "", city: "", line1: "", postalCode: "", phone: "" };

function clientError(form: typeof empty) {
  if (form.fullName.trim().length < 3) return "نام را کامل وارد کنید";
  if (form.province.trim().length < 2) return "استان را وارد کنید";
  if (form.city.trim().length < 2) return "شهر را وارد کنید";
  if (form.line1.trim().length < 8) return "آدرس را کامل‌تر بنویسید";
  if (!/^\d{10}$/.test(form.postalCode.trim())) return "کد پستی باید ۱۰ رقم باشد";
  if (!/^09\d{9}$/.test(form.phone.trim())) return "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد";
  return "";
}

export default function CheckoutPage() {
  const { items, couponCode, discountAmount, clear } = useCartStore();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(empty);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  useCouponSync(subtotal);
  const { total } = orderTotal(subtotal, discountAmount);

  async function submit() {
    const invalid = clientError(form);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
          address: {
            ...form,
            postalCode: form.postalCode.trim(),
            phone: form.phone.trim(),
          },
          couponCode: couponCode || undefined,
        }),
      });
      const data = await res.json();
      if (data.redirectUrl) {
        clear();
        window.location.href = data.redirectUrl;
      } else {
        setError(data.error || "خطا در ثبت سفارش");
      }
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground mb-4">سبدی برای تسویه وجود ندارد.</p>
        <Link href="/products" className="text-accent hover:underline text-sm">بازگشت به محصولات</Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold mb-5">آدرس و پرداخت</h1>
        {status !== "loading" && !session?.user && (
          <p className="text-sm bg-muted rounded-xl px-4 py-3 mb-4">
            برای ثبت سفارش باید وارد شوید.{" "}
            <Link href="/login?callbackUrl=/checkout" className="text-accent font-medium hover:underline">
              ورود
            </Link>
          </p>
        )}
        <div className="space-y-3">
          {fields.map(([key, label, autoComplete]) => (
            <div key={key}>
              <label className="block text-sm mb-1" htmlFor={key}>{label}</label>
              <input
                id={key}
                autoComplete={autoComplete}
                inputMode={key === "phone" || key === "postalCode" ? "numeric" : undefined}
                className="field"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
        </div>
        {error && <p className="text-sm text-cta mt-3">{error}</p>}
        <button
          disabled={loading || !session?.user}
          onClick={submit}
          className="mt-5 bg-cta text-cta-foreground px-7 py-3 rounded-full font-medium disabled:opacity-50 hover:brightness-110 transition"
        >
          {loading ? "در حال انتقال..." : total === 0 ? "ثبت سفارش" : "پرداخت با زرین‌پال"}
        </button>
      </div>

      <aside className="border border-border/70 rounded-2xl bg-card p-5 lg:sticky lg:top-24">
        <h2 className="font-semibold mb-3">سفارش شما</h2>
        <ul className="space-y-2 mb-4 text-sm">
          {items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-3">
              <span className="text-muted-foreground">
                {item.name} · {item.size}/{item.color} × {item.quantity}
              </span>
              <span className="shrink-0">{formatToman(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <PriceBreakdown subtotal={subtotal} discountAmount={discountAmount} couponCode={couponCode} />
      </aside>
    </div>
  );
}

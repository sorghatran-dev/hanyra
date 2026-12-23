"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CouponCreateForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!code || !value) {
      setError("کد و مقدار تخفیف را وارد کنید");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, type, value, minOrderAmount, maxUses: maxUses || null, expiresAt: expiresAt || null }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "خطا در ثبت کد تخفیف");
      return;
    }
    setCode(""); setValue(""); setMinOrderAmount("0"); setMaxUses(""); setExpiresAt("");
    router.refresh();
  }

  return (
    <div className="border border-dashed border-border rounded-lg p-4 mb-5 grid sm:grid-cols-3 gap-3">
      <div>
        <label className="block text-xs mb-1">کد تخفیف</label>
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono uppercase" value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="مثلاً WELCOME10" />
      </div>
      <div>
        <label className="block text-xs mb-1">نوع تخفیف</label>
        <select className="w-full border border-border rounded-md px-3 py-2 text-sm" value={type} onChange={(e) => setType(e.target.value as any)}>
          <option value="PERCENT">درصدی</option>
          <option value="FIXED">مبلغ ثابت (تومان)</option>
        </select>
      </div>
      <div>
        <label className="block text-xs mb-1">مقدار</label>
        <input type="number" className="w-full border border-border rounded-md px-3 py-2 text-sm" value={value}
          onChange={(e) => setValue(e.target.value)} placeholder={type === "PERCENT" ? "مثلاً 10" : "مثلاً 50000"} />
      </div>
      <div>
        <label className="block text-xs mb-1">حداقل مبلغ سفارش (اختیاری)</label>
        <input type="number" className="w-full border border-border rounded-md px-3 py-2 text-sm" value={minOrderAmount}
          onChange={(e) => setMinOrderAmount(e.target.value)} />
      </div>
      <div>
        <label className="block text-xs mb-1">حداکثر تعداد استفاده (اختیاری)</label>
        <input type="number" className="w-full border border-border rounded-md px-3 py-2 text-sm" value={maxUses}
          onChange={(e) => setMaxUses(e.target.value)} placeholder="نامحدود" />
      </div>
      <div>
        <label className="block text-xs mb-1">تاریخ انقضا (اختیاری)</label>
        <input type="date" className="w-full border border-border rounded-md px-3 py-2 text-sm" value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)} />
      </div>
      <div className="sm:col-span-3 flex items-center gap-3">
        <button onClick={submit} disabled={loading} className="bg-primary text-primary-foreground px-5 py-2 rounded-md text-sm disabled:opacity-50">
          {loading ? "در حال ثبت..." : "افزودن کد تخفیف"}
        </button>
        {error && <p className="text-xs text-cta">{error}</p>}
      </div>
    </div>
  );
}

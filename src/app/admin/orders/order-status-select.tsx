"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const statusOptions = [
  { value: "PENDING_PAYMENT", label: "در انتظار پرداخت" },
  { value: "PAID", label: "پرداخت شده" },
  { value: "PROCESSING", label: "در حال پردازش" },
  { value: "SHIPPED", label: "ارسال شده" },
  { value: "DELIVERED", label: "تحویل شده" },
  { value: "CANCELLED", label: "لغو شده" },
  { value: "REFUNDED", label: "مرجوع شده" },
];

export default function OrderStatusSelect({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(newValue: string) {
    const previous = value;
    setValue(newValue);
    setSaving(true);
    setError("");
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newValue }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setValue(previous);
      setError(data.error || "تغییر وضعیت ممکن نشد");
      return;
    }
    router.refresh();
  }

  return (
    <>
    <select
      value={value}
      disabled={saving}
      onChange={(e) => save(e.target.value)}
      className="border border-border rounded-md px-2 py-1 text-xs bg-card disabled:opacity-50"
    >
      {statusOptions.map((s) => (
        <option key={s.value} value={s.value}>{s.label}</option>
      ))}
    </select>
    {error && <p className="text-[11px] text-cta mt-1 max-w-40">{error}</p>}
    </>
  );
}

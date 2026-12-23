"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CouponToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const router = useRouter();
  const [active, setActive] = useState(isActive);
  const [saving, setSaving] = useState(false);

  async function toggle() {
    setSaving(true);
    const res = await fetch(`/api/coupons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !active }),
    });
    if (res.ok) setActive(!active);
    setSaving(false);
    router.refresh();
  }

  return (
    <button
      onClick={toggle}
      disabled={saving}
      className={`px-2.5 py-1 rounded-md text-xs border ${
        active ? "border-primary text-primary" : "border-border text-muted-foreground"
      } disabled:opacity-50`}
    >
      {active ? "فعال" : "غیرفعال"}
    </button>
  );
}

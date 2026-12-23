"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

function slugify(input: string) {
  return input.trim().replace(/\s+/g, "-").replace(/[^\w\-\u0600-\u06FF]/g, "");
}

export default function CategoryCreateForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!name) return;
    setLoading(true);
    setError("");
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug: slug || slugify(name) }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "خطا در ثبت دسته‌بندی");
      return;
    }
    setName("");
    setSlug("");
    router.refresh();
  }

  return (
    <div className="border border-dashed border-border rounded-lg p-4 mb-5 flex flex-col sm:flex-row gap-3 sm:items-end">
      <div className="flex-1">
        <label className="block text-xs mb-1">نام دسته‌بندی</label>
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm" value={name}
          onChange={(e) => { setName(e.target.value); if (!slug) setSlug(slugify(e.target.value)); }} />
      </div>
      <div className="flex-1">
        <label className="block text-xs mb-1">اسلاگ</label>
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono" value={slug}
          onChange={(e) => setSlug(e.target.value)} />
      </div>
      <button disabled={loading} onClick={submit} className="bg-primary text-primary-foreground px-5 py-2 rounded-md text-sm disabled:opacity-50">
        {loading ? "در حال ثبت..." : "افزودن"}
      </button>
      {error && <p className="text-xs text-cta">{error}</p>}
    </div>
  );
}

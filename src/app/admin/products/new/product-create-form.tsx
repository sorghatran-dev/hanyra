"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/image-uploader";
import { Trash2, Plus } from "lucide-react";

type VariantRow = { size: string; color: string; colorHex: string; sku: string; priceDelta: string; stock: string };

function slugify(input: string) {
  return input
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-\u0600-\u06FF]/g, "");
}

export default function ProductCreateForm({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantRow[]>([
    { size: "", color: "", colorHex: "", sku: "", priceDelta: "0", stock: "0" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateVariant(i: number, field: keyof VariantRow, value: string) {
    setVariants((v) => v.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  }

  async function submit() {
    setError("");
    if (!name || !basePrice || !categoryId || variants.some((v) => !v.size || !v.color || !v.sku)) {
      setError("لطفاً نام، قیمت، دسته‌بندی و همه فیلدهای واریانت‌ها را تکمیل کنید");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          description,
          basePrice: Number(basePrice),
          categoryId,
          images,
          variants: variants.map((v) => ({
            size: v.size,
            color: v.color,
            colorHex: v.colorHex || null,
            sku: v.sku,
            priceDelta: Number(v.priceDelta) || 0,
            stock: Number(v.stock) || 0,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در ثبت محصول");
      router.push("/admin/products");
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">نام محصول</label>
          <input className="w-full border border-border rounded-md px-3 py-2 text-sm" value={name}
            onChange={(e) => { setName(e.target.value); if (!slug) setSlug(slugify(e.target.value)); }} />
        </div>
        <div>
          <label className="block text-sm mb-1">اسلاگ (آدرس)</label>
          <input className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono" value={slug}
            onChange={(e) => setSlug(e.target.value)} />
        </div>
      </div>

      <div>
        <label className="block text-sm mb-1">توضیحات</label>
        <textarea className="w-full border border-border rounded-md px-3 py-2 text-sm" rows={3} value={description}
          onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">قیمت پایه (تومان)</label>
          <input type="number" className="w-full border border-border rounded-md px-3 py-2 text-sm" value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">دسته‌بندی</label>
          <select className="w-full border border-border rounded-md px-3 py-2 text-sm" value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm mb-1">تصاویر محصول</label>
        <ImageUploader images={images} onChange={setImages} />
      </div>

      <div>
        <label className="block text-sm mb-2">واریانت‌ها (سایز / رنگ / موجودی)</label>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center border border-border rounded-md p-2">
              <input placeholder="سایز" className="border border-border rounded px-2 py-1 text-sm" value={v.size}
                onChange={(e) => updateVariant(i, "size", e.target.value)} />
              <input placeholder="رنگ" className="border border-border rounded px-2 py-1 text-sm" value={v.color}
                onChange={(e) => updateVariant(i, "color", e.target.value)} />
              <input placeholder="کد SKU" className="border border-border rounded px-2 py-1 text-sm" value={v.sku}
                onChange={(e) => updateVariant(i, "sku", e.target.value)} />
              <input placeholder="اختلاف قیمت" type="number" className="border border-border rounded px-2 py-1 text-sm" value={v.priceDelta}
                onChange={(e) => updateVariant(i, "priceDelta", e.target.value)} />
              <input placeholder="موجودی" type="number" className="border border-border rounded px-2 py-1 text-sm" value={v.stock}
                onChange={(e) => updateVariant(i, "stock", e.target.value)} />
              <button type="button" onClick={() => setVariants((v2) => v2.filter((_, idx) => idx !== i))}
                className="text-cta p-1 justify-self-start">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <button type="button"
          onClick={() => setVariants((v) => [...v, { size: "", color: "", colorHex: "", sku: "", priceDelta: "0", stock: "0" }])}
          className="mt-2 flex items-center gap-1 text-sm text-accent hover:underline">
          <Plus className="w-4 h-4" /> افزودن واریانت
        </button>
      </div>

      {error && <p className="text-sm text-cta">{error}</p>}

      <button disabled={loading} onClick={submit}
        className="bg-primary text-primary-foreground px-6 py-2.5 rounded-md font-medium disabled:opacity-50">
        {loading ? "در حال ثبت..." : "ثبت محصول"}
      </button>
    </div>
  );
}

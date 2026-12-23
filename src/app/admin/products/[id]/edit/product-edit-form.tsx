"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/image-uploader";
import { Trash2, Plus } from "lucide-react";

export default function ProductEditForm({ product, categories }: { product: any; categories: any[] }) {
  const router = useRouter();
  const [name, setName] = useState(product.name);
  const [description, setDescription] = useState(product.description || "");
  const [basePrice, setBasePrice] = useState(String(product.basePrice));
  const [categoryId, setCategoryId] = useState(product.categoryId);
  const [isActive, setIsActive] = useState(product.isActive);
  const [images, setImages] = useState<{ id: string; url: string }[]>(product.images);
  const [variants, setVariants] = useState<any[]>(product.variants);
  const [newVariant, setNewVariant] = useState({ size: "", color: "", sku: "", priceDelta: "0", stock: "0" });
  const [savingField, setSavingField] = useState(false);
  const [message, setMessage] = useState("");

  async function saveBasics() {
    setSavingField(true);
    setMessage("");
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, basePrice: Number(basePrice), categoryId, isActive }),
    });
    setSavingField(false);
    setMessage(res.ok ? "ذخیره شد" : "خطا در ذخیره‌سازی");
    router.refresh();
  }

  async function addImages(urls: string[]) {
    const added = urls.filter((u) => !images.some((img) => img.url === u));
    for (const url of added) {
      const res = await fetch(`/api/products/${product.id}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      setImages((prev) => [...prev, { id: data.id, url: data.url }]);
    }
  }

  async function removeImage(url: string) {
    const img = images.find((i) => i.url === url);
    if (!img) return;
    await fetch(`/api/products/${product.id}/images/${img.id}`, { method: "DELETE" });
    setImages((prev) => prev.filter((i) => i.id !== img.id));
  }

  async function updateVariant(id: string, field: "stock" | "priceDelta", value: string) {
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)));
  }

  async function saveVariant(id: string) {
    const v = variants.find((x) => x.id === id);
    await fetch(`/api/products/${product.id}/variants/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: Number(v.stock), priceDelta: Number(v.priceDelta) }),
    });
    setMessage("موجودی/قیمت واریانت ذخیره شد");
  }

  async function deleteVariant(id: string) {
    const res = await fetch(`/api/products/${product.id}/variants/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    setVariants((prev) => prev.filter((v) => v.id !== id));
  }

  async function addVariant() {
    if (!newVariant.size || !newVariant.color || !newVariant.sku) return;
    const res = await fetch(`/api/products/${product.id}/variants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newVariant),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error);
      return;
    }
    setVariants((prev) => [...prev, data]);
    setNewVariant({ size: "", color: "", sku: "", priceDelta: "0", stock: "0" });
  }

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1">نام محصول</label>
          <input className="w-full border border-border rounded-md px-3 py-2 text-sm" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">دسته‌بندی</label>
          <select className="w-full border border-border rounded-md px-3 py-2 text-sm" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm mb-1">توضیحات</label>
        <textarea className="w-full border border-border rounded-md px-3 py-2 text-sm" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <div>
          <label className="block text-sm mb-1">قیمت پایه (تومان)</label>
          <input type="number" className="w-full border border-border rounded-md px-3 py-2 text-sm" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
          محصول فعال باشد
        </label>
      </div>

      <button onClick={saveBasics} disabled={savingField} className="bg-primary text-primary-foreground px-5 py-2 rounded-md text-sm disabled:opacity-50">
        {savingField ? "در حال ذخیره..." : "ذخیره تغییرات اصلی"}
      </button>

      <div>
        <label className="block text-sm mb-1">تصاویر محصول</label>
        <ImageUploader images={images.map((i) => i.url)} onChange={(urls) => {
          if (urls.length > images.length) addImages(urls);
          else {
            const removed = images.map((i) => i.url).find((u) => !urls.includes(u));
            if (removed) removeImage(removed);
          }
        }} />
      </div>

      <div>
        <label className="block text-sm mb-2">واریانت‌های موجود</label>
        <div className="space-y-2">
          {variants.map((v) => (
            <div key={v.id} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center border border-border rounded-md p-2 text-sm">
              <span>{v.size}</span>
              <span>{v.color}</span>
              <input type="number" className="border border-border rounded px-2 py-1" value={v.priceDelta}
                onChange={(e) => updateVariant(v.id, "priceDelta", e.target.value)} placeholder="اختلاف قیمت" />
              <input type="number" className="border border-border rounded px-2 py-1" value={v.stock}
                onChange={(e) => updateVariant(v.id, "stock", e.target.value)} placeholder="موجودی" />
              <button onClick={() => saveVariant(v.id)} className="text-accent text-xs hover:underline">ذخیره</button>
              <button onClick={() => deleteVariant(v.id)} className="text-cta justify-self-start"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center border border-dashed border-border rounded-md p-2 mt-2">
          <input placeholder="سایز" className="border border-border rounded px-2 py-1 text-sm" value={newVariant.size}
            onChange={(e) => setNewVariant({ ...newVariant, size: e.target.value })} />
          <input placeholder="رنگ" className="border border-border rounded px-2 py-1 text-sm" value={newVariant.color}
            onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })} />
          <input placeholder="کد SKU" className="border border-border rounded px-2 py-1 text-sm" value={newVariant.sku}
            onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })} />
          <input placeholder="اختلاف قیمت" type="number" className="border border-border rounded px-2 py-1 text-sm" value={newVariant.priceDelta}
            onChange={(e) => setNewVariant({ ...newVariant, priceDelta: e.target.value })} />
          <input placeholder="موجودی" type="number" className="border border-border rounded px-2 py-1 text-sm" value={newVariant.stock}
            onChange={(e) => setNewVariant({ ...newVariant, stock: e.target.value })} />
          <button onClick={addVariant} className="flex items-center gap-1 text-accent text-sm"><Plus className="w-4 h-4" /> افزودن</button>
        </div>
      </div>

      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
}

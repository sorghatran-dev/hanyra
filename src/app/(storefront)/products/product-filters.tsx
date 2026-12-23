"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

export default function ProductFilters({ sizes }: { sizes: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const q = searchParams.get("q") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const selectedSizes = searchParams.getAll("size");

  function updateParams(mutator: (p: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutator(params);
    router.push(`${pathname}?${params.toString()}`);
  }

  function toggleSize(size: string) {
    updateParams((p) => {
      const current = p.getAll("size");
      p.delete("size");
      if (current.includes(size)) {
        current.filter((s) => s !== size).forEach((s) => p.append("size", s));
      } else {
        [...current, size].forEach((s) => p.append("size", s));
      }
    });
  }

  function clearAll() {
    const category = searchParams.get("category");
    router.push(category ? `${pathname}?category=${category}` : pathname);
  }

  const hasActiveFilters = q || minPrice || maxPrice || selectedSizes.length > 0;

  return (
    <div className="mb-5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            defaultValue={q}
            onKeyDown={(e) => {
              if (e.key === "Enter") updateParams((p) => p.set("q", (e.target as HTMLInputElement).value));
            }}
            onBlur={(e) => updateParams((p) => (e.target.value ? p.set("q", e.target.value) : p.delete("q")))}
            placeholder="جست‌وجوی محصول..."
            className="w-full border border-border rounded-md pr-9 pl-3 py-2 text-sm bg-card"
          />
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 border border-border rounded-md px-3 py-2 text-sm bg-card"
        >
          <SlidersHorizontal className="w-4 h-4" /> فیلتر
        </button>
      </div>

      {open && (
        <div className="mt-3 border border-border rounded-lg p-4 bg-card grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs mb-1.5">بازه قیمت (تومان)</label>
            <div className="flex gap-2">
              <input
                type="number"
                defaultValue={minPrice}
                placeholder="از"
                onBlur={(e) => updateParams((p) => (e.target.value ? p.set("minPrice", e.target.value) : p.delete("minPrice")))}
                className="w-full border border-border rounded-md px-2 py-1.5 text-sm"
              />
              <input
                type="number"
                defaultValue={maxPrice}
                placeholder="تا"
                onBlur={(e) => updateParams((p) => (e.target.value ? p.set("maxPrice", e.target.value) : p.delete("maxPrice")))}
                className="w-full border border-border rounded-md px-2 py-1.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs mb-1.5">سایز</label>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleSize(s)}
                  className={`px-3 py-1 text-xs rounded-md border transition-colors ${
                    selectedSizes.includes(s) ? "bg-primary text-primary-foreground border-primary" : "border-border"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <button onClick={clearAll} className="mt-2 flex items-center gap-1 text-xs text-cta hover:underline">
          <X className="w-3 h-3" /> حذف همه‌ی فیلترها
        </button>
      )}
    </div>
  );
}

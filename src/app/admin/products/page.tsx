import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import Link from "next/link";
import { Plus, Pencil } from "lucide-react";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true, variants: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">محصولات</h1>
        <Link href="/admin/products/new" className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm">
          <Plus className="w-4 h-4" /> افزودن محصول
        </Link>
      </div>
      <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full text-sm bg-card">
        <thead className="bg-muted">
          <tr>
            <th className="p-2 text-right">نام</th>
            <th className="p-2 text-right">دسته</th>
            <th className="p-2 text-right">قیمت پایه</th>
            <th className="p-2 text-right">مجموع موجودی</th>
            <th className="p-2 text-right">وضعیت</th>
            <th className="p-2 text-right"></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-t border-border">
              <td className="p-2">{p.name}</td>
              <td className="p-2">{p.category.name}</td>
              <td className="p-2">{formatToman(p.basePrice)}</td>
              <td className="p-2">{p.variants.reduce((s, v) => s + v.stock, 0)}</td>
              <td className="p-2">{p.isActive ? "فعال" : "غیرفعال"}</td>
              <td className="p-2">
                <Link href={`/admin/products/${p.id}/edit`} className="flex items-center gap-1 text-accent hover:underline">
                  <Pencil className="w-3.5 h-3.5" /> ویرایش
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}

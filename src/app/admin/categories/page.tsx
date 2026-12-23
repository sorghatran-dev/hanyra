import { prisma } from "@/lib/prisma";
import CategoryCreateForm from "./category-create-form";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ include: { products: true } });
  return (
    <div>
      <h1 className="text-xl font-bold mb-4">دسته‌بندی‌ها</h1>
      <CategoryCreateForm />
      <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full text-sm bg-card">
        <thead className="bg-muted">
          <tr>
            <th className="p-2 text-right">نام</th>
            <th className="p-2 text-right">اسلاگ</th>
            <th className="p-2 text-right">تعداد محصول</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-t border-border">
              <td className="p-2">{c.name}</td>
              <td className="p-2 font-mono">{c.slug}</td>
              <td className="p-2">{c.products.length}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}

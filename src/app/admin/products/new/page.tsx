import { prisma } from "@/lib/prisma";
import ProductCreateForm from "./product-create-form";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold mb-5">افزودن محصول جدید</h1>
      <ProductCreateForm categories={categories} />
    </div>
  );
}

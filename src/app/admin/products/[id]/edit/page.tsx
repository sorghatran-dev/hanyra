import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ProductEditForm from "./product-edit-form";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true, variants: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) return notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold mb-5">ویرایش محصول</h1>
      <ProductEditForm product={product} categories={categories} />
    </div>
  );
}

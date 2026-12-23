import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Suspense } from "react";
import ProductCard from "../product-card";
import ProductFilters from "./product-filters";

type SearchParams = {
  category?: string;
  q?: string;
  minPrice?: string;
  maxPrice?: string;
  size?: string | string[];
};

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  const sizes = Array.isArray(searchParams.size)
    ? searchParams.size
    : searchParams.size
    ? [searchParams.size]
    : [];

  const where: any = {
    isActive: true,
    ...(searchParams.category ? { category: { slug: searchParams.category } } : {}),
    ...(searchParams.q ? { name: { contains: searchParams.q, mode: "insensitive" } } : {}),
    ...(searchParams.minPrice || searchParams.maxPrice
      ? {
          basePrice: {
            ...(searchParams.minPrice ? { gte: Number(searchParams.minPrice) } : {}),
            ...(searchParams.maxPrice ? { lte: Number(searchParams.maxPrice) } : {}),
          },
        }
      : {}),
    ...(sizes.length > 0 ? { variants: { some: { size: { in: sizes } } } } : {}),
  };

  const [products, allSizes, wishlistIds] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { images: true, category: true, reviews: { select: { rating: true } }, variants: { select: { stock: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.variant.findMany({ select: { size: true }, distinct: ["size"] }),
    userId
      ? prisma.wishlistItem.findMany({ where: { userId }, select: { productId: true } })
      : Promise.resolve([]),
  ]);

  const sizeOptions = [...new Set(allSizes.map((v) => v.size))];
  const wishlistSet = new Set(wishlistIds.map((w) => w.productId));

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold mb-4">محصولات</h1>
      <Suspense fallback={null}>
        <ProductFilters sizes={sizeOptions} />
      </Suspense>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} wishlisted={wishlistSet.has(p.id)} />
        ))}
        {products.length === 0 && (
          <p className="text-muted-foreground col-span-full text-center py-10">
            محصولی با این مشخصات یافت نشد.
          </p>
        )}
      </div>
    </div>
  );
}

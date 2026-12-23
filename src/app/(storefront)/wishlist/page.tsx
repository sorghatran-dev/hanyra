import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ProductCard from "../product-card";

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?callbackUrl=/wishlist");

  const items = await prisma.wishlistItem.findMany({
    where: { userId: (session.user as any).id },
    include: {
      product: { include: { images: true, category: true, reviews: { select: { rating: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold mb-5 sm:mb-6">علاقه‌مندی‌های من</h1>
      {items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground mb-4">لیست علاقه‌مندی‌های شما خالی است.</p>
          <a href="/products" className="text-accent hover:underline text-sm">مشاهده محصولات</a>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8">
          {items.map((i) => (
            <ProductCard key={i.id} product={i.product} wishlisted />
          ))}
        </div>
      )}
    </div>
  );
}

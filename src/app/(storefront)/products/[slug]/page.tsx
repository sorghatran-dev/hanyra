import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AddToCartForm from "./add-to-cart-form";
import ProductGallery from "@/components/product-gallery";
import ReviewStars from "./review-stars";
import ReviewForm from "./review-form";
import WishlistButton from "../../wishlist-button";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions);

  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: true,
      variants: true,
      category: true,
      reviews: { include: { user: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!product) return notFound();

  const avgRating = product.reviews.length
    ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
    : 0;

  const userId = (session?.user as any)?.id;
  const myReview = userId ? product.reviews.find((r) => r.userId === userId) : undefined;
  const isWishlisted = userId
    ? !!(await prisma.wishlistItem.findUnique({ where: { userId_productId: { userId, productId: product.id } } }))
    : false;

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-6 md:gap-12">
        <ProductGallery
          name={product.name}
          images={[...product.images].sort((a, b) => a.position - b.position)}
        />
        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="text-sm text-accent font-medium">{product.category.name}</div>
            <WishlistButton productId={product.id} initialWishlisted={isWishlisted} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold mb-2">{product.name}</h1>
          {product.reviews.length > 0 && (
            <div className="flex items-center gap-2 mb-3">
              <ReviewStars rating={avgRating} />
              <span className="text-sm text-muted-foreground">
                {avgRating.toFixed(1)} ({product.reviews.length.toLocaleString("fa-IR")} نظر)
              </span>
            </div>
          )}
          <p className="text-muted-foreground mb-6 text-sm sm:text-base leading-7">{product.description}</p>
          <AddToCartForm product={product} />
        </div>
      </div>

      <div className="mt-12 sm:mt-16 max-w-2xl">
        <h2 className="text-lg font-bold mb-4">نظرات مشتریان</h2>
        <div className="mb-5">
          <ReviewForm productId={product.id} existing={myReview ? { rating: myReview.rating, comment: myReview.comment } : undefined} />
        </div>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">هنوز نظری ثبت نشده — اولین نفر باشید.</p>
        ) : (
          <ul className="space-y-4">
            {product.reviews.map((r) => (
              <li key={r.id} className="border-t border-border pt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{r.user.name || "کاربر"}</span>
                  <ReviewStars rating={r.rating} size={14} />
                </div>
                {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                <p className="text-xs text-muted-foreground mt-1">
                  {new Intl.DateTimeFormat("fa-IR").format(r.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

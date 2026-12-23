import Link from "next/link";
import { formatToman } from "@/lib/utils";
import { Star } from "lucide-react";
import WishlistButton from "./wishlist-button";

export default function ProductCard({ product, wishlisted = false }: { product: any; wishlisted?: boolean }) {
  const reviews: { rating: number }[] = product.reviews || [];
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const inStock = !product.variants || product.variants.some((v: { stock: number }) => v.stock > 0);

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] bg-muted rounded-xl overflow-hidden mb-3">
        {product.images[0] && (
          <img
            src={product.images[0].url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}
        {!inStock && (
          <span className="absolute top-2 right-2 text-[11px] bg-foreground/80 text-background px-2 py-0.5 rounded-full">
            ناموجود
          </span>
        )}
        <WishlistButton productId={product.id} initialWishlisted={wishlisted} className="absolute top-2 left-2" />
      </div>
      <div className="px-0.5">
        <div className="text-[11px] tracking-wide text-accent font-medium mb-0.5 uppercase">{product.category.name}</div>
        <div className="font-medium text-sm sm:text-[15px] leading-snug text-foreground">{product.name}</div>
        {reviews.length > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3 h-3 fill-accent text-accent" />
            <span className="text-xs text-muted-foreground">{avgRating.toFixed(1)} ({reviews.length})</span>
          </div>
        )}
        <div className="text-sm sm:text-[15px] mt-1.5 font-semibold">{formatToman(product.basePrice)}</div>
      </div>
    </Link>
  );
}

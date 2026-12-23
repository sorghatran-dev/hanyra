import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ProductCard from "./product-card";

const categoryTiles = [
  { label: "مانتو", slug: "manteau", note: "برش روزمره" },
  { label: "عبا", slug: "abaya", note: "دوخت آزاد" },
  { label: "روسری", slug: "scarf", note: "ابریشم و نخی" },
  { label: "چادر", slug: "chador", note: "رسمی و سبک" },
];

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  const [products, wishlistIds] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      include: { images: true, category: true, reviews: { select: { rating: true } }, variants: { select: { stock: true } } },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    userId
      ? prisma.wishlistItem.findMany({ where: { userId }, select: { productId: true } })
      : Promise.resolve([]),
  ]);
  const wishlistSet = new Set(wishlistIds.map((w) => w.productId));

  return (
    <div>
      <section className="islamic-pattern relative overflow-hidden rounded-3xl bg-primary text-primary-foreground px-6 py-16 sm:px-14 sm:py-24 mb-10 text-center">
        <p className="text-accent text-xs tracking-[0.25em] mb-3">MAISON</p>
        <h1 className="text-3xl sm:text-5xl font-bold mb-4 tracking-tight">پوشاکی که آرام می‌ایستد</h1>
        <p className="text-primary-foreground/75 max-w-md mx-auto text-sm sm:text-base leading-8">
          مانتو، عبا، روسری و چادر با برش امروزی و دوخت ایرانی. ارسال رایگان برای سفارش‌های بالای دو میلیون تومان.
        </p>
        <a
          href="/products"
          className="inline-block mt-8 bg-accent text-accent-foreground text-sm font-medium px-8 py-3 rounded-full hover:brightness-105 transition"
        >
          ورود به فروشگاه
        </a>
      </section>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-14">
        {categoryTiles.map((c) => (
          <a
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 hover:border-accent transition-colors"
          >
            <span className="block font-medium">{c.label}</span>
            <span className="block text-xs text-muted-foreground mt-1">{c.note}</span>
          </a>
        ))}
      </div>

      <div className="flex items-center justify-between mb-5 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold">جدیدترین محصولات</h2>
        <a href="/products" className="text-xs sm:text-sm text-accent hover:underline">مشاهده همه</a>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} wishlisted={wishlistSet.has(p.id)} />
        ))}
      </div>
    </div>
  );
}

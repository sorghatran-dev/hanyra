import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ProductCard from "./product-card";

const categories = [
  { label: "چادر", slug: "chador", en: "CHADOR", note: "وقار در سادگی", tone: "from-[#eee6da] to-[#d8c6ae]" },
  { label: "عبا", slug: "abaya", en: "ABAYA", note: "فرم‌های روان و آزاد", tone: "from-[#e5ded4] to-[#c7b9a7]" },
  { label: "مانتو", slug: "manteau", en: "MANTEAU", note: "برای هر روز و هر فصل", tone: "from-[#e9e3dc] to-[#cfc2b3]" },
  { label: "روسری و شال", slug: "scarf", en: "SCARVES", note: "جزئیاتی برای کامل شدن", tone: "from-[#e8dfd2] to-[#cbb89f]" },
];

const occasions = [
  { title: "روزمره", description: "انتخاب‌های راحت و خوش‌فرم", href: "/products", number: "01" },
  { title: "محل کار", description: "سادگی حرفه‌ای و ماندگار", href: "/products?sort=popular", number: "02" },
  { title: "مهمانی", description: "جزئیاتی برای لحظه‌های خاص", href: "/products", number: "03" },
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
    userId ? prisma.wishlistItem.findMany({ where: { userId }, select: { productId: true } }) : Promise.resolve([]),
  ]);
  const wishlistSet = new Set(wishlistIds.map((w) => w.productId));

  return (
    <div className="space-y-16 sm:space-y-24 pb-8">
      <section className="relative min-h-[440px] overflow-hidden rounded-[2rem] bg-[#29241f] text-[#f7f1e8] sm:min-h-[540px]">
        <div className="absolute inset-0 opacity-25 hanyra-hero-texture" />
        <div className="absolute -left-20 -top-24 h-80 w-80 rounded-full border border-[#c6a878]/30" />
        <div className="absolute -left-8 -top-12 h-56 w-56 rounded-full border border-[#c6a878]/20" />
        <div className="relative z-10 flex min-h-[440px] flex-col justify-center px-7 py-16 sm:min-h-[540px] sm:px-16 lg:w-3/5">
          <span className="mb-5 text-[10px] tracking-[.42em] text-[#d7bd91]">HANYRA · MODEST LIVING</span>
          <h1 className="max-w-2xl text-4xl font-light leading-[1.65] sm:text-6xl">زیبایی، در <span className="font-semibold text-[#d7bd91]">سادگی</span> معنا می‌شود</h1>
          <p className="mt-5 max-w-lg text-sm leading-8 text-white/65 sm:text-base">انتخابی آرام از پوشاکی باوقار؛ برای روزهایی که می‌خواهید خودتان باشید.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="/products" className="rounded-full bg-[#c6a878] px-8 py-3.5 text-sm font-medium text-[#29241f] transition hover:bg-[#dfc69d]">مشاهده مجموعه</a>
            <a href="/lookbooks" className="rounded-full border border-white/25 px-8 py-3.5 text-sm text-white transition hover:border-[#d7bd91] hover:text-[#d7bd91]">الهام از استایل‌ها</a>
          </div>
        </div>
        <div className="absolute bottom-8 left-8 hidden text-left text-[10px] tracking-[.3em] text-white/35 sm:block">TIMELESS · MODEST · ELEGANT</div>
        <div className="absolute bottom-0 left-0 top-0 hidden w-[34%] border-r border-white/10 bg-gradient-to-l from-[#c6a878]/10 to-transparent lg:block" />
      </section>

      <section>
        <div className="mb-7 flex items-end justify-between">
          <div><p className="eyebrow">DISCOVER HANYRA</p><h2 className="section-title">دسته‌بندی محصولات</h2></div>
          <a href="/products" className="text-xs text-[#8d7048] hover:underline">همه محصولات ←</a>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">
          {categories.map((category) => (
            <a key={category.slug} href={`/products?category=${category.slug}`} className={`category-editorial group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br ${category.tone} p-5 sm:min-h-64 sm:p-7`}>
              <span className="text-[9px] tracking-[.3em] text-[#54483a]/55">{category.en}</span>
              <div className="relative z-10"><h3 className="text-xl font-medium text-[#342d26] sm:text-2xl">{category.label}</h3><p className="mt-1 text-[11px] text-[#54483a]/70">{category.note}</p></div>
              <span className="absolute -bottom-10 -left-5 text-8xl font-serif text-white/20 transition duration-500 group-hover:-translate-y-3">✳</span>
            </a>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-7 flex items-end justify-between">
          <div><p className="eyebrow">JUST ARRIVED</p><h2 className="section-title">تازه‌های هانیرا</h2><p className="mt-2 text-xs text-muted-foreground">تازه‌ترین انتخاب‌ها، با دقت برای شما</p></div>
          <a href="/products" className="text-xs text-[#8d7048] hover:underline">مشاهده همه ←</a>
        </div>
        {products.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} wishlisted={wishlistSet.has(p.id)} />)}</div> : <div className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">محصولی برای نمایش وجود ندارد؛ محصولات را از پنل مدیریت اضافه کنید.</div>}
      </section>

      <section className="rounded-[2rem] bg-[#eee8df] px-6 py-10 sm:px-12 sm:py-14">
        <div className="mb-8 text-center"><p className="eyebrow">DRESS FOR THE MOMENT</p><h2 className="section-title">برای هر موقعیت، انتخابی درخور</h2><p className="mt-2 text-xs text-[#786e62]">از روزهای پرمشغله تا لحظه‌های به‌یادماندنی</p></div>
        <div className="grid gap-3 sm:grid-cols-3">
          {occasions.map((item) => <a key={item.number} href={item.href} className="group rounded-2xl border border-[#d8cfc3] bg-white/55 p-6 transition hover:-translate-y-1 hover:bg-white"><span className="text-[10px] tracking-[.25em] text-[#a28a69]">{item.number}</span><h3 className="mt-5 text-xl text-[#393129]">{item.title}</h3><p className="mt-2 text-xs text-[#786e62]">{item.description}</p><span className="mt-6 inline-block text-sm text-[#8d7048] transition group-hover:-translate-x-1">مشاهده انتخاب‌ها ←</span></a>)}
        </div>
      </section>

      <section className="grid items-center gap-8 rounded-[2rem] border border-[#e5ddd1] p-6 sm:grid-cols-2 sm:p-10">
        <div><p className="eyebrow">THE HANYRA EDIT</p><h2 className="section-title">استایل خودتان را پیدا کنید</h2><p className="mt-3 max-w-md text-sm leading-8 text-muted-foreground">در مجموعه‌های الهام‌بخش هانیرا، ترکیب‌هایی برای سلیقه‌ها و موقعیت‌های متفاوت پیدا کنید. یک انتخاب کوچک می‌تواند حال‌وهوای یک استایل را تغییر دهد.</p><a href="/lookbooks" className="mt-6 inline-flex rounded-full border border-[#b99a6b] px-7 py-3 text-xs text-[#755b37] transition hover:bg-[#b99a6b] hover:text-white">دیدن Lookbook</a></div>
        <div className="h-56 overflow-hidden rounded-2xl bg-gradient-to-br from-[#d7c8b4] via-[#eee6db] to-[#b9a48a] p-7 sm:h-72"><div className="flex h-full flex-col justify-between border border-white/45 p-5 text-[#514638]"><span className="text-[9px] tracking-[.4em]">HANYRA COLLECTION</span><div><p className="font-serif text-4xl sm:text-5xl">The Art of</p><p className="mt-1 font-serif text-4xl italic sm:text-5xl">Simplicity</p></div><span className="text-[9px] tracking-[.3em]">A QUIETER KIND OF BEAUTY</span></div></div>
      </section>

      <section className="grid gap-5 border-y border-border/70 py-8 sm:grid-cols-3">
        {[{ title: "انتخاب باکیفیت", desc: "توجه به جزئیات و مشخصات هر محصول" }, { title: "خرید مطمئن", desc: "پرداخت آنلاین از درگاه امن" }, { title: "همراهی تا تحویل", desc: "امکان پیگیری وضعیت سفارش" }].map((x) => <div key={x.title} className="text-center"><h3 className="text-sm font-medium">{x.title}</h3><p className="mt-2 text-xs text-muted-foreground">{x.desc}</p></div>)}
      </section>
    </div>
  );
}

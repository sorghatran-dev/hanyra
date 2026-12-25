import SiteHeader from "./site-header";

export const dynamic = "force-dynamic";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">{children}</main>
      <footer className="border-t border-border/70 mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-3 text-sm">
          <div>
            <div className="font-semibold tracking-[.18em] text-primary mb-2">HANYRA</div>
            <p className="text-muted-foreground leading-7">انتخابی آرام از پوشاک باوقار؛ با توجه به کیفیت، جزئیات و تجربه خرید مطمئن.</p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium">مجموعه‌ها</span>
            <a href="/products?category=manteau" className="text-muted-foreground hover:text-foreground">مانتو</a>
            <a href="/products?category=abaya" className="text-muted-foreground hover:text-foreground">عبا</a>
            <a href="/products?category=scarf" className="text-muted-foreground hover:text-foreground">روسری</a>
            <a href="/products?category=chador" className="text-muted-foreground hover:text-foreground">چادر</a>
            <a href="/lookbooks" className="text-muted-foreground hover:text-foreground">Lookbook</a>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium">حساب</span>
            <a href="/orders" className="text-muted-foreground hover:text-foreground">سفارش‌های من</a>
            <a href="/wishlist" className="text-muted-foreground hover:text-foreground">علاقه‌مندی‌ها</a>
            <a href="/cart" className="text-muted-foreground hover:text-foreground">سبد خرید</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

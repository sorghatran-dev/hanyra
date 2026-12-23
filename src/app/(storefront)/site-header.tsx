"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, ShoppingBag, User, PackageSearch, LogOut, Heart, Search } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";

const categories = [
  { label: "مانتو", slug: "manteau" },
  { label: "عبا", slug: "abaya" },
  { label: "روسری", slug: "scarf" },
  { label: "چادر", slug: "chador" },
];

function CartButton({ onClick, className = "" }: { onClick?: () => void; className?: string }) {
  const [ready, setReady] = useState(false);
  const count = useCartStore((s) => s.items.reduce((sum, item) => sum + item.quantity, 0));
  useEffect(() => setReady(true), []);

  return (
    <Link href="/cart" onClick={onClick} className={`relative grid place-items-center w-9 h-9 rounded-full hover:bg-muted transition-colors ${className}`} aria-label="سبد خرید">
      <ShoppingBag className="w-4 h-4" />
      {ready && count > 0 && (
        <span className="absolute -top-0.5 -left-0.5 min-w-4 h-4 px-1 rounded-full bg-cta text-cta-foreground text-[10px] leading-4 text-center">
          {count.toLocaleString("fa-IR")}
        </span>
      )}
    </Link>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border/70">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground grid place-items-center text-sm font-bold">م</span>
          <span className="text-lg font-bold text-primary tracking-tight">مزون</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-foreground/80">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="hover:text-accent transition-colors">
              {c.label}
            </Link>
          ))}
        </nav>

        <form action="/products" className="hidden lg:flex items-center relative">
          <Search className="w-3.5 h-3.5 absolute right-3 text-muted-foreground" />
          <input name="q" placeholder="جست‌وجو" className="w-36 focus:w-48 transition-all bg-muted/70 rounded-full pr-8 pl-3 py-1.5 text-xs outline-none" />
        </form>

        <div className="flex items-center gap-1">
          {session?.user && (
            <Link href="/wishlist" className="hidden sm:grid place-items-center w-9 h-9 rounded-full hover:bg-muted transition-colors" aria-label="علاقه‌مندی‌ها">
              <Heart className="w-4 h-4" />
            </Link>
          )}
          <span className="hidden sm:contents">
            <CartButton />
          </span>
          {session?.user ? (
            <>
              <Link href="/orders" className="hidden sm:grid place-items-center w-9 h-9 rounded-full hover:bg-muted transition-colors" aria-label="سفارش‌های من">
                <PackageSearch className="w-4 h-4" />
              </Link>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="hidden sm:grid place-items-center w-9 h-9 rounded-full hover:bg-muted hover:text-cta transition-colors" aria-label="خروج">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link href="/login" className="hidden sm:grid place-items-center w-9 h-9 rounded-full hover:bg-muted transition-colors" aria-label="ورود">
              <User className="w-4 h-4" />
            </Link>
          )}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="باز کردن منو">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-border bg-background px-4 py-3 flex flex-col gap-3 text-sm">
          {categories.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} onClick={() => setOpen(false)}>
              {c.label}
            </Link>
          ))}
          <div className="border-t border-border pt-3 flex flex-col gap-3">
            <Link href="/cart" onClick={() => setOpen(false)} className="flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4" /> سبد خرید
            </Link>
            <form action="/products" className="lg:hidden">
              <input name="q" placeholder="جست‌وجوی محصول" className="field" />
            </form>
            {session?.user ? (
              <>
                <Link href="/wishlist" onClick={() => setOpen(false)} className="flex items-center gap-1.5">
                  <Heart className="w-4 h-4" /> علاقه‌مندی‌ها
                </Link>
                <Link href="/orders" onClick={() => setOpen(false)} className="flex items-center gap-1.5">
                  <PackageSearch className="w-4 h-4" /> سفارش‌های من
                </Link>
                <button onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-1.5 text-cta">
                  <LogOut className="w-4 h-4" /> خروج
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setOpen(false)} className="flex items-center gap-1.5">
                <User className="w-4 h-4" /> ورود
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

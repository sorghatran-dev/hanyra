"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Shirt, FolderTree, ShoppingCart, BarChart3, Tag, Menu, X } from "lucide-react";

const items = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard },
  { href: "/admin/products", label: "محصولات", icon: Shirt },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: FolderTree },
  { href: "/admin/coupons", label: "کدهای تخفیف", icon: Tag },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingCart },
  { href: "/admin/reports", label: "گزارش فروش", icon: BarChart3 },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const Nav = (
    <nav className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
              active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="md:hidden flex items-center justify-between border-b border-border px-4 h-14 bg-card">
        <span className="font-bold text-primary">پنل مدیریت مزون</span>
        <button onClick={() => setOpen(!open)} aria-label="باز کردن منو">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && <div className="md:hidden border-b border-border bg-card px-4 py-3">{Nav}</div>}

      <aside className="hidden md:block border-l border-border bg-card/60 p-4 w-56 shrink-0">
        <div className="font-bold text-primary mb-5 px-1">پنل مدیریت مزون</div>
        {Nav}
      </aside>
    </>
  );
}

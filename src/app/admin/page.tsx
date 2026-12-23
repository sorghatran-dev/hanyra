import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import { Package, ShoppingCart, AlertTriangle, Wallet } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const [productCount, pendingOrders, paidOrders, lowStock] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.count({ where: { status: "PENDING_PAYMENT" } }),
    prisma.order.findMany({ where: { status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] } } }),
    prisma.variant.findMany({ where: { stock: { lt: 3 } }, include: { product: true }, take: 6 }),
  ]);

  const totalRevenue = paidOrders.reduce((s, o) => s + o.total, 0);

  const stats = [
    { label: "محصولات فعال", value: productCount, icon: Package },
    { label: "سفارش‌های موفق", value: paidOrders.length, icon: ShoppingCart },
    { label: "در انتظار پرداخت", value: pendingOrders, icon: AlertTriangle },
    { label: "جمع فروش", value: formatToman(totalRevenue), icon: Wallet },
  ];

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold mb-5 sm:mb-6">داشبورد</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="border border-border rounded-lg bg-card p-4">
            <Icon className="w-5 h-5 text-accent mb-2" />
            <div className="text-xs text-muted-foreground mb-1">{label}</div>
            <div className="text-lg sm:text-xl font-bold">{value}</div>
          </div>
        ))}
      </div>

      <div className="border border-border rounded-lg bg-card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-sm sm:text-base">موجودی رو به اتمام</h2>
          <Link href="/admin/products" className="text-xs text-accent hover:underline">مدیریت محصولات</Link>
        </div>
        {lowStock.length === 0 ? (
          <p className="text-sm text-muted-foreground">موردی با موجودی کم وجود ندارد.</p>
        ) : (
          <ul className="space-y-2">
            {lowStock.map((v) => (
              <li key={v.id} className="flex justify-between text-sm">
                <span>{v.product.name} — سایز {v.size} / {v.color}</span>
                <span className="text-cta font-medium">{v.stock} عدد</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

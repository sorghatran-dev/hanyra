import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import OrderStatusSelect from "./order-status-select";
import Link from "next/link";
import { Eye } from "lucide-react";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { user: true, payment: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">سفارش‌ها</h1>
      <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full text-sm bg-card">
        <thead className="bg-muted">
          <tr>
            <th className="p-2 text-right">شماره سفارش</th>
            <th className="p-2 text-right">مشتری</th>
            <th className="p-2 text-right">مبلغ</th>
            <th className="p-2 text-right">وضعیت</th>
            <th className="p-2 text-right">تاریخ</th>
            <th className="p-2 text-right"></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t border-border">
              <td className="p-2 font-mono text-xs">{o.id.slice(0, 10)}…</td>
              <td className="p-2">{o.user?.name || o.user?.email}</td>
              <td className="p-2">{formatToman(o.total)}</td>
              <td className="p-2"><OrderStatusSelect orderId={o.id} status={o.status} /></td>
              <td className="p-2">{new Intl.DateTimeFormat("fa-IR").format(o.createdAt)}</td>
              <td className="p-2">
                <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-1 text-accent hover:underline">
                  <Eye className="w-3.5 h-3.5" /> جزئیات
                </Link>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-muted-foreground">سفارشی ثبت نشده است.</td></tr>
          )}
        </tbody>
      </table></div>
    </div>
  );
}

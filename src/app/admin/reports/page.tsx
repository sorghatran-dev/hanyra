import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import SalesChart from "./sales-chart";

export default async function AdminReportsPage() {
  const paidOrders = await prisma.order.findMany({
    where: { status: { in: ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] } },
  });

  const totalRevenue = paidOrders.reduce((s, o) => s + o.total, 0);
  const byDay = new Map<string, number>();
  for (const o of paidOrders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) || 0) + o.total);
  }
  const chartData = [...byDay.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, total]) => ({ date, total }));

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">گزارش فروش</h1>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="border rounded p-4">
          <div className="text-sm text-muted-foreground">تعداد سفارش موفق</div>
          <div className="text-2xl font-bold">{paidOrders.length}</div>
        </div>
        <div className="border rounded p-4">
          <div className="text-sm text-muted-foreground">جمع فروش</div>
          <div className="text-2xl font-bold">{formatToman(totalRevenue)}</div>
        </div>
        <div className="border rounded p-4">
          <div className="text-sm text-muted-foreground">میانگین هر سفارش</div>
          <div className="text-2xl font-bold">
            {formatToman(paidOrders.length ? Math.round(totalRevenue / paidOrders.length) : 0)}
          </div>
        </div>
      </div>
      <SalesChart data={chartData} />
    </div>
  );
}

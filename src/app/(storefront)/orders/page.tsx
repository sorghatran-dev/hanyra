import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/lib/order-state";
import { redirect } from "next/navigation";

const statusColor: Record<string, string> = {
  PENDING_PAYMENT: "text-muted-foreground",
  PAID: "text-primary",
  PROCESSING: "text-accent",
  SHIPPED: "text-accent",
  DELIVERED: "text-primary",
  CANCELLED: "text-cta",
  REFUNDED: "text-cta",
};

export default async function MyOrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/login?callbackUrl=/orders");
  }

  const orders = await prisma.order.findMany({
    where: { userId: (session!.user as any).id },
    include: { items: { include: { product: true, variant: true } }, payment: true },
    orderBy: { createdAt: "desc" },
  });

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground mb-4">هنوز سفارشی ثبت نکرده‌اید.</p>
        <a href="/products" className="text-accent hover:underline text-sm">مشاهده محصولات</a>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-bold mb-5 sm:mb-6">سفارش‌های من</h1>
      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="border border-border rounded-lg bg-card p-4">
            <div className="flex flex-wrap justify-between gap-2 mb-3 text-sm">
              <span className="font-mono text-xs text-muted-foreground">
                سفارش {o.id.slice(0, 10)}…
              </span>
              <span className={`font-medium ${statusColor[o.status]}`}>{ORDER_STATUS_LABELS[o.status]}</span>
              <span className="text-muted-foreground">
                {new Intl.DateTimeFormat("fa-IR").format(o.createdAt)}
              </span>
            </div>
            <ul className="divide-y divide-border">
              {o.items.map((item) => (
                <li key={item.id} className="py-2 flex justify-between text-sm">
                  <span>
                    {item.product.name} — سایز {item.variant.size} / رنگ {item.variant.color} × {item.quantity}
                  </span>
                  <span>{formatToman(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t border-border space-y-1 text-sm text-muted-foreground">
              <div className="flex justify-between"><span>کالاها</span><span>{formatToman(o.subtotal)}</span></div>
              <div className="flex justify-between"><span>ارسال</span><span>{o.shippingCost === 0 ? "رایگان" : formatToman(o.shippingCost)}</span></div>
              {o.discountAmount > 0 && (
                <div className="flex justify-between text-primary"><span>تخفیف</span><span>- {formatToman(o.discountAmount)}</span></div>
              )}
              <div className="flex justify-between font-semibold text-foreground pt-1"><span>جمع کل</span><span>{formatToman(o.total)}</span></div>
              <p className="text-xs pt-1">{o.addressCity}، {o.addressLine1}</p>
            </div>
            {o.payment?.refId && (
              <div className="text-xs text-muted-foreground mt-1">کد پیگیری پرداخت: {o.payment.refId}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

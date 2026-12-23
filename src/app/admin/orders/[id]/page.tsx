import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import { notFound } from "next/navigation";
import OrderStatusSelect from "../order-status-select";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      user: true,
      payment: true,
      coupon: true,
      items: { include: { product: true, variant: true } },
    },
  });
  if (!order) return notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-accent mb-4">
        <ArrowRight className="w-4 h-4" /> بازگشت به سفارش‌ها
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-lg font-bold font-mono">سفارش {order.id}</h1>
          <p className="text-xs text-muted-foreground mt-1">
            ثبت‌شده در {new Intl.DateTimeFormat("fa-IR", { dateStyle: "long", timeStyle: "short" }).format(order.createdAt)}
          </p>
        </div>
        <OrderStatusSelect orderId={order.id} status={order.status} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="border border-border rounded-lg bg-card p-4">
          <h2 className="font-semibold text-sm mb-2">مشخصات مشتری</h2>
          <p className="text-sm">{order.user?.name}</p>
          <p className="text-sm text-muted-foreground">{order.user?.email}</p>
          <p className="text-sm text-muted-foreground">{order.user?.phone}</p>
        </div>
        <div className="border border-border rounded-lg bg-card p-4">
          <h2 className="font-semibold text-sm mb-2">آدرس ارسال</h2>
          <p className="text-sm">{order.addressFullName}</p>
          <p className="text-sm text-muted-foreground">{order.addressProvince}، {order.addressCity}</p>
          <p className="text-sm text-muted-foreground">{order.addressLine1}</p>
          <p className="text-sm text-muted-foreground">کد پستی: {order.addressPostal} — {order.addressPhone}</p>
        </div>
      </div>

      <div className="border border-border rounded-lg bg-card p-4 mb-6">
        <h2 className="font-semibold text-sm mb-3">اقلام سفارش</h2>
        <ul className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.id} className="py-2.5 flex justify-between text-sm">
              <span>
                {item.product.name} — سایز {item.variant.size} / رنگ {item.variant.color} × {item.quantity}
              </span>
              <span>{formatToman(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-border mt-3 pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>جمع جزء</span><span>{formatToman(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>هزینه ارسال</span><span>{order.shippingCost === 0 ? "رایگان" : formatToman(order.shippingCost)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-accent">
              <span>تخفیف{order.coupon ? ` (${order.coupon.code})` : ""}</span>
              <span>- {formatToman(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold pt-1 border-t border-border">
            <span>جمع کل</span><span>{formatToman(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="border border-border rounded-lg bg-card p-4">
        <h2 className="font-semibold text-sm mb-2">وضعیت پرداخت</h2>
        {order.payment ? (
          <div className="text-sm space-y-1">
            <p>وضعیت تراکنش: {
              { PENDING: "در انتظار", SUCCESS: "موفق", FAILED: "ناموفق" }[order.payment.status]
            }</p>
            {order.payment.refId && <p className="text-muted-foreground">کد پیگیری: {order.payment.refId}</p>}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">تراکنشی برای این سفارش ثبت نشده (سفارش رایگان یا ناقص).</p>
        )}
      </div>
    </div>
  );
}

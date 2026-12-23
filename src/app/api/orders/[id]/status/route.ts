import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";
import { releaseLines, reserveLines } from "@/lib/inventory";
import { COUPON_CONSUMED_STATUSES, ORDER_STATUSES, STOCK_HELD_STATUSES } from "@/lib/order-state";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const status = body?.status as string;
  if (!ORDER_STATUSES.includes(status)) {
    return NextResponse.json({ error: "وضعیت نامعتبر است" }, { status: 400 });
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id: params.id },
        include: { items: true },
      });
      if (!current) throw new Error("سفارش پیدا نشد");
      if (current.status === status) return current;

      const lines = current.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity }));
      const hadStock = STOCK_HELD_STATUSES.has(current.status);
      const willHoldStock = STOCK_HELD_STATUSES.has(status);
      if (hadStock && !willHoldStock) await releaseLines(tx, lines);
      if (!hadStock && willHoldStock) await reserveLines(tx, lines);

      const hadCoupon = !!current.couponId && COUPON_CONSUMED_STATUSES.has(current.status);
      const willConsumeCoupon = !!current.couponId && COUPON_CONSUMED_STATUSES.has(status);
      if (hadCoupon && !willConsumeCoupon) {
        await tx.coupon.updateMany({
          where: { id: current.couponId!, usedCount: { gt: 0 } },
          data: { usedCount: { decrement: 1 } },
        });
      }
      if (!hadCoupon && willConsumeCoupon) {
        const fresh = await tx.coupon.findUnique({ where: { id: current.couponId! } });
        if (fresh && fresh.maxUses !== null && fresh.usedCount >= fresh.maxUses) {
          throw new Error("ظرفیت این کد تخفیف تمام شده و وضعیت قابل تغییر نیست");
        }
        await tx.coupon.update({
          where: { id: current.couponId! },
          data: { usedCount: { increment: 1 } },
        });
      }

      return tx.order.update({ where: { id: current.id }, data: { status: status as OrderStatus } });
    });

    return NextResponse.json(order);
  } catch (e) {
    const message = e instanceof Error ? e.message : "تغییر وضعیت ممکن نشد";
    const statusCode = message === "سفارش پیدا نشد" ? 404 : 409;
    return NextResponse.json({ error: message }, { status: statusCode });
  }
}

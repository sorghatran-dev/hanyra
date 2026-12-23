import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { zarinpalVerify } from "@/lib/zarinpal";
import { releaseLines } from "@/lib/inventory";
import { COUPON_CONSUMED_STATUSES } from "@/lib/order-state";

async function cancelPending(orderId: string) {
  await prisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!current || current.status !== "PENDING_PAYMENT") return;
    await releaseLines(
      tx,
      current.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity }))
    );
    await tx.order.update({ where: { id: orderId }, data: { status: "CANCELLED" } });
    await tx.payment.updateMany({ where: { orderId }, data: { status: "FAILED" } });
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");
  const base = process.env.NEXT_PUBLIC_BASE_URL;

  if (!orderId) {
    return NextResponse.redirect(`${base}/checkout/result?status=error`);
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true, items: true },
  });

  if (!order || !order.payment) {
    return NextResponse.redirect(`${base}/checkout/result?status=error`);
  }

  if (COUPON_CONSUMED_STATUSES.has(order.status)) {
    return NextResponse.redirect(
      `${base}/checkout/result?status=success&order=${orderId}&ref=${order.payment.refId ?? ""}`
    );
  }

  if (order.status !== "PENDING_PAYMENT") {
    return NextResponse.redirect(`${base}/checkout/result?status=failed&order=${orderId}`);
  }

  if (!authority || (order.payment.authority && order.payment.authority !== authority)) {
    return NextResponse.redirect(`${base}/checkout/result?status=error&order=${orderId}`);
  }

  if (status !== "OK") {
    await cancelPending(orderId);
    return NextResponse.redirect(`${base}/checkout/result?status=failed&order=${orderId}`);
  }

  const verify = await zarinpalVerify({ amount: order.total, authority });

  if (verify.success) {
    await prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id: orderId } });
      if (!current || current.status !== "PENDING_PAYMENT") return;
      await tx.payment.update({
        where: { orderId },
        data: { status: "SUCCESS", refId: verify.refId ?? undefined, authority },
      });
      await tx.order.update({ where: { id: orderId }, data: { status: "PAID" } });
      if (current.couponId) {
        await tx.coupon.update({
          where: { id: current.couponId },
          data: { usedCount: { increment: 1 } },
        });
      }
    });
    return NextResponse.redirect(
      `${base}/checkout/result?status=success&order=${orderId}&ref=${verify.refId ?? ""}`
    );
  }

  await cancelPending(orderId);
  return NextResponse.redirect(`${base}/checkout/result?status=failed&order=${orderId}`);
}

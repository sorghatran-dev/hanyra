import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { zarinpalRequest } from "@/lib/zarinpal";
import { validateCoupon } from "@/lib/coupon";
import { orderTotal } from "@/lib/pricing";
import { releaseLines, reserveLines } from "@/lib/inventory";
import { z } from "zod";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().positive().max(20),
      })
    )
    .min(1)
    .max(40),
  address: z.object({
    fullName: z.string().trim().min(3, "نام را کامل وارد کنید"),
    province: z.string().trim().min(2, "استان را وارد کنید"),
    city: z.string().trim().min(2, "شهر را وارد کنید"),
    line1: z.string().trim().min(8, "آدرس را کامل‌تر بنویسید"),
    postalCode: z.string().trim().regex(/^\d{10}$/, "کد پستی باید ۱۰ رقم باشد"),
    phone: z.string().trim().regex(/^09\d{9}$/, "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد"),
  }),
  couponCode: z.string().trim().min(1).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "برای ثبت سفارش ابتدا وارد شوید" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات سفارش ناقص است" }, { status: 400 });
  }

  const { address, couponCode } = parsed.data;
  const merged = new Map<string, number>();
  for (const item of parsed.data.items) {
    merged.set(item.variantId, (merged.get(item.variantId) ?? 0) + item.quantity);
  }
  const lines = [...merged.entries()].map(([variantId, quantity]) => ({ variantId, quantity }));
  if (lines.some((line) => line.quantity > 20)) {
    return NextResponse.json({ error: "حداکثر تعداد هر کالا در یک سفارش ۲۰ عدد است" }, { status: 400 });
  }

  const variants = await prisma.variant.findMany({
    where: { id: { in: lines.map((line) => line.variantId) } },
    include: { product: true },
  });

  let subtotal = 0;
  const orderItemsData: { productId: string; variantId: string; quantity: number; unitPrice: number }[] = [];
  for (const line of lines) {
    const variant = variants.find((v) => v.id === line.variantId);
    if (!variant || !variant.product.isActive) {
      return NextResponse.json({ error: "یکی از کالاهای سبد دیگر قابل فروش نیست" }, { status: 400 });
    }
    const unitPrice = variant.product.basePrice + variant.priceDelta;
    subtotal += unitPrice * line.quantity;
    orderItemsData.push({
      productId: variant.productId,
      variantId: variant.id,
      quantity: line.quantity,
      unitPrice,
    });
  }

  let discountAmount = 0;
  let couponId: string | undefined;
  if (couponCode) {
    const result = await validateCoupon(couponCode, subtotal);
    if (!result.valid) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    discountAmount = result.discountAmount;
    couponId = result.coupon.id;
  }

  const { shipping: shippingCost, total } = orderTotal(subtotal, discountAmount);
  const userId = (session.user as { id: string }).id;

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      await reserveLines(tx, lines);
      const created = await tx.order.create({
        data: {
          userId,
          status: "PENDING_PAYMENT",
          addressFullName: address.fullName,
          addressProvince: address.province,
          addressCity: address.city,
          addressLine1: address.line1,
          addressPostal: address.postalCode,
          addressPhone: address.phone,
          subtotal,
          shippingCost,
          discountAmount,
          couponId,
          total,
          items: { create: orderItemsData },
        },
      });

      if (total <= 0) {
        if (couponId) {
          const fresh = await tx.coupon.findUnique({ where: { id: couponId } });
          if (!fresh || (fresh.maxUses !== null && fresh.usedCount >= fresh.maxUses)) {
            throw new Error("ظرفیت استفاده از این کد تخفیف تمام شده است");
          }
          await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
        }
        return tx.order.update({ where: { id: created.id }, data: { status: "PAID" } });
      }

      return created;
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "ثبت سفارش ممکن نشد";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (total <= 0) {
    return NextResponse.json({ redirectUrl: `/checkout/result?status=success&order=${order.id}&ref=FREE` });
  }

  try {
    const { authority, redirectUrl } = await zarinpalRequest({
      amount: total,
      description: `پرداخت سفارش ${order.id}`,
      callbackUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payment/zarinpal/callback?orderId=${order.id}`,
      mobile: address.phone,
    });

    await prisma.payment.create({
      data: { orderId: order.id, authority, amount: total, status: "PENDING" },
    });

    return NextResponse.json({ redirectUrl });
  } catch (e) {
    await prisma.$transaction(async (tx) => {
      await releaseLines(tx, lines);
      await tx.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
    });
    const message = e instanceof Error ? e.message : "خطا در اتصال به درگاه";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { userId: (session.user as { id: string }).id },
    include: { items: { include: { product: true, variant: true } }, payment: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

import { prisma } from "@/lib/prisma";

export async function validateCoupon(code: string, subtotal: number) {
  const coupon = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });

  if (!coupon || !coupon.isActive) {
    return { valid: false as const, error: "کد تخفیف معتبر نیست" };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { valid: false as const, error: "این کد تخفیف منقضی شده است" };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false as const, error: "ظرفیت استفاده از این کد تخفیف تمام شده است" };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false as const,
      error: `حداقل مبلغ سفارش برای این کد ${coupon.minOrderAmount.toLocaleString("fa-IR")} تومان است`,
    };
  }

  const raw =
    coupon.type === "PERCENT"
      ? Math.round((subtotal * Math.min(coupon.value, 100)) / 100)
      : coupon.value;
  const discountAmount = Math.min(Math.max(raw, 0), subtotal);

  return { valid: true as const, coupon, discountAmount };
}

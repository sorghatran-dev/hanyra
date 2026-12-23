/** آستانه و هزینه ارسال؛ هم سبد و هم API سفارش از همین تابع استفاده می‌کنند. */
export const FREE_SHIPPING_THRESHOLD = 2_000_000;
export const STANDARD_SHIPPING = 50_000;

export function shippingCost(subtotal: number) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
}

export function orderTotal(subtotal: number, discountAmount: number) {
  const shipping = shippingCost(subtotal);
  const discount = Math.min(Math.max(discountAmount, 0), subtotal);
  const total = Math.max(subtotal + shipping - discount, 0);
  return { shipping, discount, total };
}

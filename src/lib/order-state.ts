export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "در انتظار پرداخت",
  PAID: "پرداخت شده",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مرجوع شده",
};

/** وضعیت‌هایی که موجودی واریانت را نگه می‌دارند. */
export const STOCK_HELD_STATUSES = new Set([
  "PENDING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
]);

/** کد تخفیف فقط بعد از پرداخت موفق مصرف می‌شود، نه در انتظار پرداخت. */
export const COUPON_CONSUMED_STATUSES = new Set(["PAID", "PROCESSING", "SHIPPED", "DELIVERED"]);

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS);

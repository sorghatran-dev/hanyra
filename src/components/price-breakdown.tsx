import { FREE_SHIPPING_THRESHOLD, orderTotal } from "@/lib/pricing";
import { formatToman } from "@/lib/utils";

export default function PriceBreakdown({
  subtotal,
  discountAmount,
  couponCode,
}: {
  subtotal: number;
  discountAmount: number;
  couponCode?: string | null;
}) {
  const { shipping, discount, total } = orderTotal(subtotal, discountAmount);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="space-y-2 text-sm">
      {subtotal > 0 && remaining > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-1.5">
            {formatToman(remaining)} تا ارسال رایگان
          </p>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-accent rounded-full"
              style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
            />
          </div>
        </div>
      )}
      {subtotal > 0 && remaining <= 0 && (
        <p className="text-xs text-primary">ارسال این سفارش رایگان است.</p>
      )}
      <div className="flex justify-between text-muted-foreground">
        <span>جمع کالاها</span>
        <span>{formatToman(subtotal)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>هزینه ارسال</span>
        <span>{shipping === 0 ? "رایگان" : formatToman(shipping)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-primary">
          <span>تخفیف{couponCode ? ` (${couponCode})` : ""}</span>
          <span>- {formatToman(discount)}</span>
        </div>
      )}
      <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
        <span>مبلغ قابل پرداخت</span>
        <span>{formatToman(total)}</span>
      </div>
    </div>
  );
}

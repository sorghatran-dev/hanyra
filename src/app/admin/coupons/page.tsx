import { prisma } from "@/lib/prisma";
import CouponCreateForm from "./coupon-create-form";
import CouponToggle from "./coupon-toggle";
import { formatToman } from "@/lib/utils";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">کدهای تخفیف</h1>
      <CouponCreateForm />
      <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full text-sm bg-card">
        <thead className="bg-muted">
          <tr>
            <th className="p-2 text-right">کد</th>
            <th className="p-2 text-right">نوع</th>
            <th className="p-2 text-right">مقدار</th>
            <th className="p-2 text-right">حداقل سفارش</th>
            <th className="p-2 text-right">استفاده</th>
            <th className="p-2 text-right">انقضا</th>
            <th className="p-2 text-right">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {coupons.map((c) => (
            <tr key={c.id} className="border-t border-border">
              <td className="p-2 font-mono font-medium">{c.code}</td>
              <td className="p-2">{c.type === "PERCENT" ? "درصدی" : "مبلغ ثابت"}</td>
              <td className="p-2">{c.type === "PERCENT" ? `${c.value}%` : formatToman(c.value)}</td>
              <td className="p-2">{c.minOrderAmount > 0 ? formatToman(c.minOrderAmount) : "—"}</td>
              <td className="p-2">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
              <td className="p-2">{c.expiresAt ? new Intl.DateTimeFormat("fa-IR").format(c.expiresAt) : "—"}</td>
              <td className="p-2"><CouponToggle id={c.id} isActive={c.isActive} /></td>
            </tr>
          ))}
          {coupons.length === 0 && (
            <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">کد تخفیفی ثبت نشده است.</td></tr>
          )}
        </tbody>
      </table></div>
    </div>
  );
}

import Link from "next/link";

export default function CheckoutResultPage({
  searchParams,
}: {
  searchParams: { status?: string; ref?: string; order?: string };
}) {
  const success = searchParams.status === "success";
  const ref = searchParams.ref && searchParams.ref !== "FREE" ? searchParams.ref : null;

  return (
    <div className="max-w-md mx-auto text-center py-16">
      {success ? (
        <>
          <h1 className="text-2xl font-bold text-primary mb-2">سفارش ثبت شد</h1>
          <p className="text-muted-foreground text-sm leading-7">
            {ref ? `کد پیگیری پرداخت: ${ref}` : "این سفارش بدون پرداخت درگاه ثبت شد."}
          </p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-cta mb-2">پرداخت انجام نشد</h1>
          <p className="text-muted-foreground text-sm leading-7">
            موجودی کالاها آزاد شد. سبد خالی است؛ محصول را دوباره اضافه کنید و پرداخت را تکرار کنید.
          </p>
        </>
      )}
      <div className="flex justify-center gap-3 mt-8 text-sm">
        <Link href="/orders" className="bg-primary text-primary-foreground px-5 py-2.5 rounded-full">
          سفارش‌های من
        </Link>
        <Link href="/products" className="border border-border px-5 py-2.5 rounded-full">
          ادامه خرید
        </Link>
      </div>
    </div>
  );
}

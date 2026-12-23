import { NextRequest, NextResponse } from "next/server";
import { validateCoupon } from "@/lib/coupon";

export async function POST(req: NextRequest) {
  const { code, subtotal } = await req.json();
  if (!code || typeof subtotal !== "number") {
    return NextResponse.json({ valid: false, error: "درخواست نامعتبر" }, { status: 400 });
  }
  const result = await validateCoupon(code, subtotal);
  if (!result.valid) {
    return NextResponse.json({ valid: false, error: result.error });
  }
  return NextResponse.json({ valid: true, discountAmount: result.discountAmount });
}

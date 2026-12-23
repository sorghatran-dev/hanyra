import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { variantId: string } }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }
  const body = await req.json();
  const variant = await prisma.variant.update({
    where: { id: params.variantId },
    data: {
      ...(body.stock !== undefined ? { stock: Number(body.stock) } : {}),
      ...(body.priceDelta !== undefined ? { priceDelta: Number(body.priceDelta) } : {}),
    },
  });
  return NextResponse.json(variant);
}

export async function DELETE(req: NextRequest, { params }: { params: { variantId: string } }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }
  try {
    await prisma.variant.delete({ where: { id: params.variantId } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "این واریانت در سفارش‌های ثبت‌شده استفاده شده و قابل حذف نیست" },
      { status: 400 }
    );
  }
}

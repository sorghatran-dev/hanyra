import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }
  const body = await req.json();
  try {
    const variant = await prisma.variant.create({
      data: {
        productId: params.id,
        size: body.size,
        color: body.color,
        colorHex: body.colorHex || null,
        sku: body.sku,
        priceDelta: Number(body.priceDelta) || 0,
        stock: Number(body.stock) || 0,
      },
    });
    return NextResponse.json(variant);
  } catch (e: any) {
    return NextResponse.json({ error: "این ترکیب سایز/رنگ یا کد SKU قبلاً ثبت شده" }, { status: 400 });
  }
}

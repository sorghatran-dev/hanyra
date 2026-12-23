import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json([]);
  const items = await prisma.wishlistItem.findMany({
    where: { userId: (session.user as any).id },
    select: { productId: true },
  });
  return NextResponse.json(items.map((i) => i.productId));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "برای افزودن به علاقه‌مندی‌ها ابتدا وارد شوید" }, { status: 401 });
  }
  const { productId } = await req.json();
  const userId = (session.user as any).id;

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ wishlisted: false });
  }
  await prisma.wishlistItem.create({ data: { userId, productId } });
  return NextResponse.json({ wishlisted: true });
}

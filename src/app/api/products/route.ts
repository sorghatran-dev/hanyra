import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const products = await prisma.product.findMany({
    where: { isActive: true, ...(category ? { category: { slug: category } } : {}) },
    include: { images: true, variants: true, category: true },
  });
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }
  const body = await req.json();
  const product = await prisma.product.create({
    data: {
      name: body.name,
      slug: body.slug,
      description: body.description,
      basePrice: body.basePrice,
      categoryId: body.categoryId,
      images: { create: (body.images || []).map((url: string, i: number) => ({ url, position: i })) },
      variants: { create: body.variants || [] },
    },
  });
  return NextResponse.json(product);
}

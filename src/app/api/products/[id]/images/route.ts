import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "ADMIN") {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }
  const { url } = await req.json();
  const count = await prisma.productImage.count({ where: { productId: params.id } });
  const image = await prisma.productImage.create({
    data: { productId: params.id, url, position: count },
  });
  return NextResponse.json(image);
}

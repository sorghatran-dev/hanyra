import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "برای ثبت نظر ابتدا وارد شوید" }, { status: 401 });
  }
  const { rating, comment } = await req.json();
  const ratingNum = Number(rating);
  if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
    return NextResponse.json({ error: "امتیاز باید بین ۱ تا ۵ باشد" }, { status: 400 });
  }

  try {
    const review = await prisma.review.upsert({
      where: { productId_userId: { productId: params.id, userId: (session.user as any).id } },
      update: { rating: ratingNum, comment: comment || null },
      create: {
        productId: params.id,
        userId: (session.user as any).id,
        rating: ratingNum,
        comment: comment || null,
      },
      include: { user: true },
    });
    return NextResponse.json(review);
  } catch (e: any) {
    return NextResponse.json({ error: "خطا در ثبت نظر" }, { status: 500 });
  }
}

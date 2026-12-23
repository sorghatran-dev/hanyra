import { Prisma } from "@prisma/client";

type Line = { variantId: string; quantity: number };

export async function reserveLines(tx: Prisma.TransactionClient, lines: Line[]) {
  for (const line of lines) {
    const variant = await tx.variant.findUnique({
      where: { id: line.variantId },
      include: { product: { select: { name: true, isActive: true } } },
    });
    const name = variant?.product.name ?? "یکی از کالاها";
    if (!variant || !variant.product.isActive) {
      throw new Error(`«${name}» دیگر برای فروش فعال نیست`);
    }
    const updated = await tx.variant.updateMany({
      where: { id: line.variantId, stock: { gte: line.quantity } },
      data: { stock: { decrement: line.quantity } },
    });
    if (updated.count !== 1) {
      throw new Error(`موجودی «${name}» کافی نیست`);
    }
  }
}

export async function releaseLines(tx: Prisma.TransactionClient, lines: Line[]) {
  for (const line of lines) {
    await tx.variant.update({
      where: { id: line.variantId },
      data: { stock: { increment: line.quantity } },
    });
  }
}

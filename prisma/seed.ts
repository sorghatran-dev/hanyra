import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@12345", 10);
  await prisma.user.upsert({
    where: { email: "admin@maison.local" },
    update: {},
    create: {
      name: "مدیر فروشگاه",
      email: "admin@maison.local",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const categories = [
    { name: "مانتو", slug: "manteau" },
    { name: "عبا", slug: "abaya" },
    { name: "روسری", slug: "scarf" },
    { name: "چادر", slug: "chador" },
  ];

  for (const c of categories) {
    const category = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c,
    });

    await prisma.product.upsert({
      where: { slug: `${c.slug}-namoone` },
      update: {},
      create: {
        name: `${c.name} نمونه`,
        slug: `${c.slug}-namoone`,
        description: `توضیحات محصول نمونه برای دسته ${c.name}`,
        basePrice: 1200000,
        categoryId: category.id,
        images: { create: [{ url: "/placeholder.jpg", position: 0 }] },
        variants: {
          create: [
            { size: "38", color: "مشکی", colorHex: "#111111", sku: `${c.slug}-38-black`, stock: 10 },
            { size: "40", color: "مشکی", colorHex: "#111111", sku: `${c.slug}-40-black`, stock: 8 },
            { size: "38", color: "سرمه‌ای", colorHex: "#1b2a4a", sku: `${c.slug}-38-navy`, stock: 5 },
          ],
        },
      },
    });
  }

  console.log("Seed completed. Admin login: admin@maison.local / Admin@12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vazir",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مزون | فروشگاه مانتو، عبا، روسری و چادر",
  description: "فروشگاه آنلاین پوشاک اسلامی با بهترین کیفیت",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen antialiased font-vazir">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

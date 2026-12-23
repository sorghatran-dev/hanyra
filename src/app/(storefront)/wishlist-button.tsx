"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";

export default function WishlistButton({
  productId,
  initialWishlisted,
  className = "",
}: {
  productId: string;
  initialWishlisted: boolean;
  className?: string;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [loading, setLoading] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!session?.user) {
      router.push("/login?callbackUrl=/products");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) setWishlisted(data.wishlisted);
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label="افزودن به علاقه‌مندی‌ها"
      className={`grid place-items-center rounded-full bg-background/90 backdrop-blur w-8 h-8 shadow-sm transition-transform hover:scale-110 disabled:opacity-60 ${className}`}
    >
      <Heart className={`w-4 h-4 transition-colors ${wishlisted ? "fill-cta text-cta" : "text-foreground"}`} />
    </button>
  );
}

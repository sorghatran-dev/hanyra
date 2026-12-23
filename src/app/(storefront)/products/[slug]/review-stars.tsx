"use client";
import { Star } from "lucide-react";

export default function ReviewStars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          width={size}
          height={size}
          className={n <= Math.round(rating) ? "fill-accent text-accent" : "text-border"}
        />
      ))}
    </div>
  );
}

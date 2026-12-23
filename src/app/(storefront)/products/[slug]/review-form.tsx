"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import Link from "next/link";

export default function ReviewForm({ productId, existing }: { productId: string; existing?: { rating: number; comment: string | null } }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [rating, setRating] = useState(existing?.rating || 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(existing?.comment || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (!session?.user) {
    return (
      <p className="text-sm text-muted-foreground">
        برای ثبت نظر ابتدا <Link href="/login" className="text-accent hover:underline">وارد شوید</Link>.
      </p>
    );
  }

  async function submit() {
    if (!rating) {
      setError("لطفاً امتیاز را انتخاب کنید");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch(`/api/products/${productId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "خطا در ثبت نظر");
      return;
    }
    setDone(true);
    router.refresh();
  }

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-sm font-medium mb-2">{existing ? "ویرایش نظر شما" : "ثبت نظر شما"}</p>
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => setRating(n)}>
            <Star className={`w-6 h-6 ${(hover || rating) >= n ? "fill-accent text-accent" : "text-border"}`} />
          </button>
        ))}
      </div>
      <textarea
        className="w-full border border-border rounded-md px-3 py-2 text-sm mb-3"
        rows={3}
        placeholder="نظر شما درباره‌ی این محصول (اختیاری)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <p className="text-xs text-cta mb-2">{error}</p>}
      {done && <p className="text-xs text-primary mb-2">نظر شما ثبت شد.</p>}
      <button onClick={submit} disabled={loading} className="bg-primary text-primary-foreground px-5 py-2 rounded-md text-sm disabled:opacity-50">
        {loading ? "در حال ثبت..." : "ثبت نظر"}
      </button>
    </div>
  );
}

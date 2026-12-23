"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "خطا در ثبت‌نام");

      const signInRes = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });
      if (signInRes?.error) throw new Error("ثبت‌نام شد ولی ورود خودکار ناموفق بود، لطفاً وارد شوید");
      router.push("/");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-16 sm:mt-20 px-4">
      <h1 className="text-2xl font-bold mb-6 text-center">ثبت‌نام</h1>
      <div className="space-y-3">
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm" placeholder="نام و نام خانوادگی"
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm" placeholder="ایمیل" type="email"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm" placeholder="شماره موبایل (اختیاری)"
          value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="w-full border border-border rounded-md px-3 py-2 text-sm" placeholder="رمز عبور" type="password"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <p className="text-sm text-cta">{error}</p>}
        <button disabled={loading} onClick={submit}
          className="w-full bg-primary text-primary-foreground rounded-md py-2.5 font-medium disabled:opacity-50">
          {loading ? "در حال ثبت‌نام..." : "ثبت‌نام"}
        </button>
        <p className="text-sm text-center text-muted-foreground">
          حساب دارید؟ <Link href="/login" className="text-accent hover:underline">ورود</Link>
        </p>
      </div>
    </div>
  );
}

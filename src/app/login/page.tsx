
"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("ایمیل و رمز عبور را وارد کنید");
      return;
    }

    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!res || res.error) {
        setError("ایمیل یا رمز عبور اشتباه است");
        return;
      }

      const callbackUrl = search.get("callbackUrl");
      const destination =
        callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
          ? callbackUrl
          : "/";

      router.replace(destination);
      router.refresh();
    } catch {
      setError("خطایی هنگام ورود رخ داد. دوباره تلاش کنید");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="max-w-sm mx-auto mt-16 sm:mt-20 px-4"
    >
      <h1 className="text-2xl font-bold mb-6 text-center">
        ورود به حساب کاربری
      </h1>

      <div className="space-y-4">
        <input
          className="field w-full"
          placeholder="ایمیل"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />

        <input
          className="field w-full"
          placeholder="رمز عبور"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />

        {error && (
          <p className="text-sm text-cta" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={submit}
          className="w-full bg-primary text-primary-foreground rounded-md py-2.5 font-medium disabled:opacity-50"
        >
          {loading ? "در حال ورود..." : "ورود"}
        </button>

        <p className="text-sm text-center text-muted-foreground">
          حساب کاربری ندارید؟{" "}
          <Link href="/register" className="underline">
            ثبت‌نام کنید
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center mt-16">لطفاً صبر کنید...</div>}>
      <LoginForm />
    </Suspense>
  );
}

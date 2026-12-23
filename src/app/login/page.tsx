"use client";
import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      email, password, redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("ایمیل یا رمز عبور اشتباه است");
    } else {
      router.push(search.get("callbackUrl") || "/");
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-16 sm:mt-20 px-4">
      <h1 className="text-2xl font-bold mb-6 text-center">ورود</h1>
      <div className="space-y-3">
        <input className="field" placeholder="ایمیل" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        <input className="field" placeholder="رمز عبور" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        {error && <p className="text-sm text-cta">{error}</p>}
        <button disabled={loading} onClick={submit} className="w-full bg-primary text-primary-foreground rounded-md py-2.5 font-medium disabled:opacity-50">
          {loading ? "در حال ورود..." : "ورود"}
        </button>
        <p className="text-sm text-center text-muted-foreground">
          حساب ندارید؟ <Link href="/register" className="text-accent hover:underline">ثبت‌نام</Link>
        </p>
      </div>
    </div>
  );
}

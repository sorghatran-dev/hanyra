// اتصال به درگاه پرداخت زرین‌پال (Payment Request + Verify)
const SANDBOX = process.env.ZARINPAL_SANDBOX === "true";
const BASE = SANDBOX ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com";
const API_BASE = SANDBOX ? "https://sandbox.zarinpal.com/pg/v4" : "https://payment.zarinpal.com/pg/v4";

export async function zarinpalRequest(params: {
  amount: number; // به تومان - در API باید به ریال ضرب در ۱۰ تبدیل شود
  description: string;
  callbackUrl: string;
  mobile?: string;
  email?: string;
}) {
  const res = await fetch(`${API_BASE}/payment/request.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: params.amount * 10,
      description: params.description,
      callback_url: params.callbackUrl,
      metadata: { mobile: params.mobile, email: params.email },
    }),
  });
  const data = await res.json();
  if (data?.data?.code === 100) {
    return {
      authority: data.data.authority as string,
      redirectUrl: `${BASE}/pg/StartPay/${data.data.authority}`,
    };
  }
  throw new Error(data?.errors?.message || "خطا در ایجاد تراکنش زرین‌پال");
}

export async function zarinpalVerify(params: { amount: number; authority: string }) {
  const res = await fetch(`${API_BASE}/payment/verify.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      merchant_id: process.env.ZARINPAL_MERCHANT_ID,
      amount: params.amount * 10,
      authority: params.authority,
    }),
  });
  const data = await res.json();
  if (data?.data?.code === 100 || data?.data?.code === 101) {
    return { success: true, refId: data.data.ref_id as string };
  }
  return { success: false, refId: null };
}

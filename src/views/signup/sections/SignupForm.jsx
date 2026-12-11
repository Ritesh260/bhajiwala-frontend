"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Leaf, Loader2 } from "lucide-react";
import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const cleanDigits = (value, length) => value.replace(/\D/g, "").slice(0, length);

export default function SignupForm({ initialPhone = "", redirectPath = "" }) {
  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState(() => {
    return { name: "", phone: /^[6-9]\d{9}$/.test(initialPhone) ? initialPhone : "", email: "", password: "" };
  });
  const [otp, setOtp] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [step, setStep] = useState("details");
  const [cooldown, setCooldown] = useState(0);
  const [expiresIn, setExpiresIn] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const otpInput = useRef(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!cooldown) return undefined;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);
  useEffect(() => {
    if (step !== "verify" || !expiresIn) return undefined;
    const timer = window.setTimeout(() => setExpiresIn((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, expiresIn]);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.name === "phone" ? cleanDigits(event.target.value, 10) : event.target.value }));
  const requestCode = async () => {
    setError("");
    if (loading || cooldown) return;
    if (!form.name.trim() || !/^[6-9]\d{9}$/.test(form.phone) || !form.email.trim() || form.password.length < 6) {
      setError("Enter your name, a valid 10-digit mobile number, email, and a password of at least 6 characters.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/user/auth/registration/request-otp", { phone: form.phone, email: form.email });
      setStep("verify");
      setMaskedEmail(response.data.maskedEmail || form.email);
      setOtp("");
      setCooldown(60);
      setExpiresIn(300);
      showToast(`A verification code was sent to ${response.data.maskedEmail || form.email}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send a verification code. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const finishSignup = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (!/^\d{6}$/.test(otp)) { setError("Enter the 6-digit verification code."); return; }
    try {
      setLoading(true);
      const response = await api.post("/user/auth/registration/verify-otp", { ...form, otp });
      login(response.data.token, response.data.user);
      showToast("Your BhajiWala account is ready.");
      const safePath = redirectPath.startsWith("/") && !redirectPath.startsWith("//") ? redirectPath : "/";
      router.replace(safePath);
    } catch (err) {
      setError(err.response?.data?.message || "We couldn’t verify this code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-xl">
      <div className="bg-green-700 px-8 py-7 text-white"><div className="flex items-center gap-2 text-sm font-semibold"><Leaf size={19} /> BhajiWala</div><h1 className="mt-5 text-2xl font-bold">{step === "details" ? "Create your account" : "Verify your email"}</h1><p className="mt-2 text-sm text-green-50">{step === "details" ? "Join us for fresh groceries, delivered." : `Enter the code sent to ${maskedEmail}`}</p></div>
      <div className="p-7 sm:p-8">
        <form onSubmit={step === "details" ? (event) => { event.preventDefault(); requestCode(); } : finishSignup} className="space-y-4">
          {step === "details" ? <>
            <label className="block text-sm font-semibold text-gray-700">Full name<input name="name" value={form.name} onChange={update} autoComplete="name" className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 font-normal outline-none focus:border-green-600" required /></label>
            <label className="block text-sm font-semibold text-gray-700">Mobile number<div className="mt-2 flex overflow-hidden rounded-xl border border-gray-300 focus-within:border-green-600"><span className="border-r bg-gray-50 px-4 py-3 font-normal text-gray-600">+91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={form.phone} onChange={update} placeholder="10-digit number" className="min-w-0 flex-1 px-4 py-3 font-normal outline-none" required /></div></label>
            <label className="block text-sm font-semibold text-gray-700">Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 font-normal outline-none focus:border-green-600" required /></label>
            <label className="block text-sm font-semibold text-gray-700">Password<input name="password" type="password" value={form.password} onChange={update} autoComplete="new-password" minLength={6} className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 font-normal outline-none focus:border-green-600" required /></label>
          </> : <>
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-3 text-sm text-green-800"><span>+91 {form.phone}</span><button type="button" disabled={loading} onClick={() => { setStep("details"); setError(""); }} className="font-semibold underline">Change</button></div>
            <label className="block text-sm font-semibold text-gray-700" htmlFor="signup-otp">6-digit verification code</label>
            <input ref={otpInput} id="signup-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(event) => setOtp(cleanDigits(event.target.value, 6))} placeholder="· · · · · ·" className="w-full rounded-xl border border-gray-300 px-4 py-4 text-center text-2xl tracking-[0.6em] outline-none focus:border-green-600" />
            <p className="text-xs text-gray-500">Code expires in {Math.floor(expiresIn / 60)}:{String(expiresIn % 60).padStart(2, "0")}.</p>
            <button type="button" disabled={loading || cooldown > 0} onClick={requestCode} className="w-full py-2 text-sm font-semibold text-green-700 disabled:text-gray-400">{cooldown ? `Resend code in ${cooldown}s` : "Resend code"}</button>
          </>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={loading || (step === "verify" && otp.length !== 6)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-4 font-semibold text-white hover:bg-green-800 disabled:opacity-50">{loading ? <><Loader2 className="animate-spin" size={19} /> Please wait…</> : step === "details" ? <>Send verification code <ArrowRight size={19} /></> : "Verify and create account"}</button>
          <p className="pt-2 text-center text-sm text-gray-500">Already have an account? <Link href="/login" className="font-semibold text-green-700 hover:underline">Login with OTP</Link></p>
        </form>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Leaf, Loader2, ShieldCheck } from "lucide-react";
import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const digits = (value, max) => value.replace(/\D/g, "").slice(0, max);

export default function LoginForm({ redirectPath = "" }) {
  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [phone, setPhone] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSignupLink, setShowSignupLink] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const otpRef = useRef(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (seconds < 1) return undefined;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    if (step !== "otp" || otpExpiresIn < 1) return undefined;
    const timer = window.setTimeout(() => setOtpExpiresIn((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, otpExpiresIn]);

  const requestOtp = async (resend = false) => {
    if (loading || (resend && seconds > 0)) return;
    setError("");
    setShowSignupLink(false);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post(resend ? "/user/auth/resend-otp" : "/user/auth/request-otp", { phone });
      setStep("otp");
      setMaskedEmail(response.data.maskedEmail || "your registered email");
      setOtp("");
      setSeconds(60);
      setOtpExpiresIn(300);
      showToast(`A verification code was sent to ${response.data.maskedEmail || "your registered email"}.`, "success");
      window.setTimeout(() => otpRef.current?.focus(), 0);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send the code. Please try again.");
      setShowSignupLink(err.response?.status === 404);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit code.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/user/auth/verify-otp", { phone, otp });
      if (!response.data.success) throw new Error("Verification failed.");
      login(response.data.token, response.data.user);
      showToast("You’re signed in to BhajiWala.");
      const requestedPath = redirectPath;
      const safePath = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/";
      router.replace(safePath);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "That code could not be verified.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-md overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-xl">
      <div className="bg-green-700 px-8 py-7 text-white">
        <div className="flex items-center gap-2 text-sm font-semibold"><Leaf size={19} /> BhajiWala</div>
        <h1 className="mt-5 text-2xl font-bold">{step === "phone" ? "Login or sign up" : "Verify your email"}</h1>
        <p className="mt-2 text-sm text-green-50">{step === "phone" ? "Fresh groceries, delivered to your door." : `Enter the 6-digit code sent to ${maskedEmail}`}</p>
      </div>
      <div className="p-7 sm:p-8">
        {step === "phone" ? (
          <form onSubmit={(event) => { event.preventDefault(); requestOtp(); }} className="space-y-5">
            <label className="block text-sm font-semibold text-gray-700" htmlFor="phone">Mobile number</label>
            <div className="flex overflow-hidden rounded-xl border border-gray-300 focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
              <span className="flex items-center gap-2 border-r border-gray-200 bg-gray-50 px-4 text-gray-600">🇮🇳 <span>+91</span></span>
            <input id="phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={phone} onChange={(event) => { setPhone(digits(event.target.value, 10)); setError(""); setShowSignupLink(false); }} placeholder="10-digit mobile number" className="min-w-0 flex-1 px-4 py-4 outline-none" aria-describedby="phone-help" />
            </div>
            <p id="phone-help" className="text-xs text-gray-500">We’ll send a one-time code to the email registered with this number.</p>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {showSignupLink && <p className="-mt-2 text-sm text-gray-600">New to BhajiWala? <Link href={`/signup?phone=${encodeURIComponent(phone)}${redirectPath ? `&redirect=${encodeURIComponent(redirectPath)}` : ""}`} className="font-semibold text-green-700 underline">Create an account</Link></p>}
            <button type="submit" disabled={loading || phone.length !== 10} className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-4 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50">{loading ? <><Loader2 className="animate-spin" size={19} /> Sending code…</> : <>Continue <ArrowRight size={19} /></>}</button>
            <p className="text-center text-xs leading-5 text-gray-500">By continuing, you agree to BhajiWala’s terms and privacy policy.</p>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-5">
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-3 text-sm text-green-800"><span>+91 {phone}</span><button type="button" onClick={() => { setStep("phone"); setOtp(""); setError(""); }} className="font-semibold underline">Change</button></div>
            <label className="block text-sm font-semibold text-gray-700" htmlFor="otp">6-digit verification code</label>
            <input ref={otpRef} id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} value={otp} onChange={(event) => setOtp(digits(event.target.value, 6))} placeholder="· · · · · ·" className="w-full rounded-xl border border-gray-300 px-4 py-4 text-center text-2xl tracking-[0.6em] outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100" />
            <div className="flex items-center gap-2 text-xs text-gray-500"><ShieldCheck size={16} className="text-green-700" /> Code expires in {Math.floor(otpExpiresIn / 60)}:{String(otpExpiresIn % 60).padStart(2, "0")}. Never share your code.</div>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={loading || otp.length !== 6} className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-4 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50">{loading ? <><Loader2 className="animate-spin" size={19} /> Verifying…</> : "Verify and continue"}</button>
            <button type="button" disabled={loading || seconds > 0} onClick={() => requestOtp(true)} className="w-full py-2 text-sm font-semibold text-green-700 disabled:text-gray-400">{seconds > 0 ? `Resend code in ${seconds}s` : "Resend code"}</button>
            <p className="text-center text-sm text-gray-500">New to BhajiWala? <Link href={`/signup?phone=${phone}${redirectPath ? `&redirect=${encodeURIComponent(redirectPath)}` : ""}`} className="font-semibold text-green-700 hover:underline">Create an account</Link></p>
          </form>
        )}
        {step === "otp" && <button type="button" onClick={() => { setStep("phone"); setError(""); }} className="mt-2 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800"><ArrowLeft size={16} /> Back</button>}
      </div>
    </section>
  );
}

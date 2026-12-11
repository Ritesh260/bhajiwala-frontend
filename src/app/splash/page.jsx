"use client";

import { useRouter } from "next/navigation";
import SplashScreen from "@/views/splash/SplashScreen";

export default function Page() {
  const router = useRouter();
  return <SplashScreen onComplete={() => router.replace("/")} />;
}

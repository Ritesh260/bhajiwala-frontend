"use client";

import { useCallback, useEffect, useState } from "react";
import SplashScreen from "@/views/splash/SplashScreen";

export default function SplashWrapper() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("bhajiwala-splash") !== "complete") {
        const timer = window.setTimeout(() => setVisible(true), 0);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Storage may be unavailable in private browsing; the splash still exits once.
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  const finishSplash = useCallback(() => {
    try {
      sessionStorage.setItem("bhajiwala-splash", "complete");
    } catch {
      // The in-memory state still prevents the splash from repeating on navigation.
    }
    setVisible(false);
  }, []);

  if (!visible) return null;
  return <SplashScreen onComplete={finishSplash} />;
}

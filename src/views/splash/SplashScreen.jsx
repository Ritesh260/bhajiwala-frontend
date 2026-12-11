"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Lottie from "lottie-react";

const ANIMATION_URL = "/animations/delivery-rider.json";
const LOGO_URL = "/icons/app-icon.png";
const NOOP = () => {};

export default function SplashScreen({ onComplete = NOOP }) {
  const [animationData, setAnimationData] = useState(null);
  const [stage, setStage] = useState("logo");
  const [reducedMotion, setReducedMotion] = useState(false);
  const completed = useRef(false);

  const finishAnimation = useCallback(() => {
    setStage((current) => (current === "rider" ? "leaving" : current));
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const initializeMotion = window.setTimeout(
      () => setReducedMotion(motionQuery.matches),
      0
    );
    const updateMotion = (event) => setReducedMotion(event.matches);
    motionQuery.addEventListener?.("change", updateMotion);
    return () => {
      window.clearTimeout(initializeMotion);
      motionQuery.removeEventListener?.("change", updateMotion);
    };
  }, []);

  useEffect(() => {
    if (stage !== "logo") return undefined;
    const timer = window.setTimeout(() => setStage("rider"), 1500);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "rider" || reducedMotion) return undefined;

    let cancelled = false;
    fetch(ANIMATION_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load rider animation");
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setAnimationData(data);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Failed to load delivery rider animation:", error);
        finishAnimation();
      });

    return () => {
      cancelled = true;
    };
  }, [finishAnimation, reducedMotion, stage]);

  useEffect(() => {
    if (stage !== "rider" || !reducedMotion) return undefined;
    const timer = window.setTimeout(() => setStage("leaving"), 0);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, stage]);

  useEffect(() => {
    if (stage !== "leaving" || completed.current) return undefined;
    const timer = window.setTimeout(() => {
      completed.current = true;
      onComplete();
    }, reducedMotion ? 0 : 500);
    return () => window.clearTimeout(timer);
  }, [onComplete, reducedMotion, stage]);

  return (
    <section
      aria-label="BhajiWala welcome animation"
      aria-live="polite"
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#fbfdf9] transition-opacity duration-500 ${stage === "leaving" ? "opacity-0" : "opacity-100"}`}
    >
      {stage === "logo" && (
        <img
          src={LOGO_URL}
          alt="BhajiWala"
          className={`absolute inset-0 h-full w-full object-cover object-center ${reducedMotion ? "" : "animate-logo-fade-in"}`}
        />
      )}

      {stage === "rider" && !reducedMotion && (
        <div
          className="h-64 w-64 max-w-[75vw] sm:h-80 sm:w-80"
          aria-hidden="true"
        >
          {animationData ? (
            <Lottie
              animationData={animationData}
              autoplay
              loop={false}
              onComplete={finishAnimation}
              className="h-full w-full"
              rendererSettings={{ preserveAspectRatio: "xMidYMid meet" }}
            />
          ) : (
            <div className="h-full w-full" />
          )}
        </div>
      )}

      <style jsx>{`
        @keyframes logo-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-logo-fade-in { animation: logo-fade-in 600ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .animate-logo-fade-in { animation: none; }
        }
      `}</style>
    </section>
  );
}

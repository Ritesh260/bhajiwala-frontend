"use client";

import { useState } from "react";
import Image from "next/image";

export default function CategoryCardImage({ src, alt, width, height }) {
  const [loadedSrc, setLoadedSrc] = useState("");
  const [failedSrc, setFailedSrc] = useState("");
  const loaded = loadedSrc === src;
  const failed = failedSrc === src;

  if (failed) {
    return (
      <span className="text-sm font-medium text-gray-400">
        Image unavailable
      </span>
    );
  }

  return (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-8 animate-pulse rounded-3xl bg-white/70"
        />
      )}
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        className={`h-full w-full object-contain p-6 transition duration-500 group-hover:scale-110 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}

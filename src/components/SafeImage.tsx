"use client";

import { useState } from "react";

interface SafeImageProps {
  src: string | undefined;
  alt: string;
  className?: string;
  fallback?: string;
}

export function SafeImage({
  src,
  alt,
  className = "",
  fallback = "/placeholder.svg",
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState(src || fallback);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => setImgSrc(fallback)}
    />
  );
}
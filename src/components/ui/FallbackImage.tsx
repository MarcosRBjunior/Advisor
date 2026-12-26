"use client";

import Image from "next/image";
import { useState } from "react";

import { messages } from "@/lib/messages";

interface FallbackImageProps {
  src: string | null;
  alt: string;
  sizes: string;
  className?: string;
}

/** Fills its container and shows a placeholder when the image is missing or fails. */
export function FallbackImage({
  src,
  alt,
  sizes,
  className = "",
}: FallbackImageProps) {
  // Keeping the failed URL, not a flag, lets a new src load after a failure.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isAvailable = src !== null && src !== failedSrc;

  return (
    <span className={`relative block overflow-hidden bg-canvas ${className}`}>
      {isAvailable ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          // Optimizing would store copies of provider content on our side.
          unoptimized
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span
          role="img"
          aria-label={messages.image.unavailable(alt)}
          className="flex h-full items-center justify-center text-ink-muted"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="size-8"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="8.5" cy="10" r="1.5" />
            <path d="m4 18 5.5-5 3.5 3 3-2.5 5 4.5" />
          </svg>
        </span>
      )}
    </span>
  );
}

"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { User } from "lucide-react";

interface UserAvatarProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
  className?: string;
  size?: number;
}

function isValidImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim().toLowerCase();
  
  if (
    trimmed === "" ||
    trimmed === "null" ||
    trimmed === "undefined" ||
    trimmed === "none" ||
    trimmed === "false"
  ) {
    return false;
  }
  return (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

export function UserAvatar({ user, className = "h-8 w-8 text-xs", size = 32 }: UserAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const rawImage = user?.image;

  // Reset error state if the user's image URL changes
  useEffect(() => {
    setHasError(false);
  }, [rawImage]);

  const hasValidImage = isValidImageUrl(rawImage) && !hasError;

  // Generate fallback initial
  const initial = (
    user?.name?.trim()?.[0] ||
    user?.email?.trim()?.[0] ||
    "U"
  ).toUpperCase();

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full overflow-hidden select-none bg-linear-to-br from-blue-600 to-indigo-600 text-white font-bold shadow-xs ${className}`}
    >
      {hasValidImage ? (
        <Image
          src={rawImage!}
          alt={user?.name || "User Avatar"}
          width={size}
          height={size}
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : initial ? (
        <span className="leading-none">{initial}</span>
      ) : (
        <User className="h-4 w-4" />
      )}
    </div>
  );
}